import { InlineKeyboard } from 'grammy';
import type { Bot } from 'grammy';
import { getAdminState, clearAdminState } from '../storage/admin-state';
import { downloadAndSendMedia } from '../handlers/download-and-send';
import { createTelegraphFromUrl } from '../../downloader/web-page';
import { fetchLivePhotoClips } from '../../downloader/platforms/tiktok';
import { sendMediaToChannel } from '../handlers/send-media';
import { canOfferTelegraph, isBlockedDomain } from '../../../utils/url-detector';
import { t, getLocale } from '../../../i18n';

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function registerDownloadCallbacks(bot: Bot, env: Env, db: D1Database): void {
	const adminId = parseInt(env.ADMIN_TELEGRAM_ID, 10);
	const telegraphToken = env.TELEGRAPH_ACCESS_TOKEN;

	bot.callbackQuery(/^dl:(.+)$/, async (ctx) => {
		const action = ctx.match[1];
		const chatId = ctx.chat!.id;
		const msgId = ctx.callbackQuery.message?.message_id;
		const userId = ctx.from?.id ?? adminId;
		const firstName = ctx.from?.first_name;
		const username = ctx.from?.username;
		const locale = getLocale(ctx);
		// Quality picking, like the mp3 button, is offered to guests too, so its state lives
		// under the tapping user rather than the admin.
		// Retry is per-user for guests too: their failed link is stored under their own id, and
		// reading the admin's state instead re-downloaded the admin's last link into the guest's chat.
		const isAdmin = userId === adminId;
		const perUserAction =
			action === 'yt:mp3' ||
			action === 'video' ||
			action === 'q' ||
			action.startsWith('q:') ||
			action === 'alt' ||
			(action === 'retry' && !isAdmin) ||
			(action === 'telegraph' && !isAdmin) ||
			action === 'files' ||
			action.startsWith('files:') ||
			action.startsWith('file:') ||
			action === 'live' ||
			action === 'full';
		const stateOwner = perUserAction ? userId : adminId;
		const state = await getAdminState(db, stateOwner);

		if (!state || state.action !== 'downloading_media' || !state.context?.downloadUrl) {
			await ctx.answerCallbackQuery({ text: t(locale, 'callback.session_expired') });
			return;
		}

		const { downloadUrl, downloadPlatform, qualities, mp3Url, mediaTitle, altFormat, fileOptions, slideshowFiles } = state.context;

		// Full-resolution originals for a TikTok slideshow sent as photos:
		// the stills as documents, plus live-photo clips when the post has any.
		if (action === 'full') {
			await ctx.answerCallbackQuery();
			const files = slideshowFiles ?? [];
			for (let i = 0; i < files.length; i += 10) {
				const chunk = files.slice(i, i + 10);
				if (chunk.length === 1) {
					await sendMediaToChannel(bot, chatId, { type: 'document', url: chunk[0].url, filename: chunk[0].filename, caption: '' });
				} else {
					await sendMediaToChannel(bot, chatId, {
						type: 'mediagroup',
						caption: '',
						media: chunk.map((f) => ({ type: 'document' as const, media: f.url, filename: f.filename, caption: '', parse_mode: 'HTML' })),
					});
				}
			}
			const clips = await fetchLivePhotoClips(downloadUrl);
			for (const clip of clips) {
				await sendMediaToChannel(bot, chatId, { type: 'video', url: clip.url, filename: clip.filename, caption: '' });
			}
			return;
		}

		// Live-photo motion clips for a TikTok slideshow already sent as stills.
		if (action === 'live') {
			const clips = await fetchLivePhotoClips(downloadUrl);
			if (!clips.length) {
				// Silent: a toast only, no chat message.
				await ctx.answerCallbackQuery({ text: t(locale, 'download.live_none') });
				return;
			}
			await ctx.answerCallbackQuery();
			for (let i = 0; i < clips.length; i += 10) {
				const chunk = clips.slice(i, i + 10);
				if (chunk.length === 1) {
					await sendMediaToChannel(bot, chatId, { type: 'video', url: chunk[0].url, filename: chunk[0].filename, caption: '' });
				} else {
					await sendMediaToChannel(bot, chatId, {
						type: 'mediagroup',
						caption: '',
						media: chunk.map((clip) => ({
							type: 'video' as const,
							media: clip.url,
							filename: clip.filename,
							caption: '',
							parse_mode: 'HTML',
						})),
					});
				}
			}
			return;
		}

		// Multi-file catalogue (archive.org): format → file, two taps. State
		// stays in place so several volumes can be picked one after another.
		if (action === 'files' || action.startsWith('files:')) {
			if (!fileOptions?.length) {
				await ctx.answerCallbackQuery({ text: t(locale, 'callback.session_expired') });
				return;
			}
			await ctx.answerCallbackQuery();
			const formats = [...new Set(fileOptions.map((o) => o.format))];
			const groupOf = (format: string) => fileOptions.find((o) => o.format === format)?.group ?? 'main';
			const keyboard = new InlineKeyboard();
			const formatButtons = (group: 'main' | 'other') => {
				let shown = 0;
				formats.forEach((format, index) => {
					if (groupOf(format) !== group) return;
					const count = fileOptions.filter((o) => o.format === format).length;
					keyboard.text(count > 1 ? `${format} (${count})` : format, `dl:files:${index}`);
					if (++shown % 2 === 0) keyboard.row();
				});
				if (shown % 2 === 1) keyboard.row();
			};
			if (action === 'files') {
				// Main formats first (PDF/EPUB/FULL TEXT/JSON…), everything else
				// the item carries behind one Other Files button.
				formatButtons('main');
				const otherCount = fileOptions.filter((o) => o.group === 'other').length;
				if (otherCount) keyboard.text(t(locale, 'download.btn_other_files', { count: otherCount }), 'dl:files:other');
			} else if (action === 'files:other') {
				formatButtons('other');
				keyboard.text(t(locale, 'download.btn_back'), 'dl:files');
			} else {
				const format = formats[Number(action.slice('files:'.length))];
				fileOptions.forEach((option, index) => {
					if (option.format !== format) return;
					keyboard.text(`${format} · ${option.label}`, `dl:file:${index}`);
					keyboard.row();
				});
				keyboard.text(t(locale, 'download.btn_back'), groupOf(format) === 'other' ? 'dl:files:other' : 'dl:files');
			}
			if (msgId) await bot.api.editMessageReplyMarkup(chatId, msgId, { reply_markup: keyboard }).catch(() => {});
			return;
		}

		if (action.startsWith('file:')) {
			const picked = fileOptions?.[Number(action.slice('file:'.length))];
			if (!picked) {
				await ctx.answerCallbackQuery({ text: t(locale, 'callback.session_expired') });
				return;
			}
			await ctx.answerCallbackQuery();
			await downloadAndSendMedia(bot, chatId, picked.url, downloadPlatform || 'archive.org', 'auto', undefined, true, {
				db,
				adminId: isAdmin ? adminId : undefined,
				guestMode: !isAdmin,
				analytics: env.ANALYTICS,
				userId,
				mediaType: picked.format === 'MP3' || picked.format === 'FLAC' ? 'audio' : picked.format === 'MP4' ? 'video' : 'document',
				mediaTitle: picked.filename,
				firstName,
				username,
				locale,
				originalUrl: downloadUrl,
				telegraphToken,
				openaiApiKey: env.OPENAI_API_KEY,
			});
			return;
		}

		// Alternate rendering of a document already sent (Google Docs/Slides → PDF).
		// The stored URL is the export endpoint itself, so this sends rather than re-extracting.
		// State is left in place so the button keeps working if the user taps it again later.
		if (action === 'alt') {
			if (!altFormat) {
				await ctx.answerCallbackQuery({ text: t(locale, 'callback.session_expired') });
				return;
			}
			await ctx.answerCallbackQuery();
			await downloadAndSendMedia(bot, chatId, altFormat.url, downloadPlatform || 'Google Drive', 'auto', undefined, true, {
				db,
				analytics: env.ANALYTICS,
				userId,
				mediaType: 'document',
				mediaTitle: altFormat.filename,
				firstName,
				username,
				locale,
				originalUrl: downloadUrl,
				telegraphToken,
			});
			return;
		}

		// Telegraph page for a generic web link whose download failed — the
		// button is only offered for non-social, non-file URLs, and that is
		// re-checked here so a stale state cannot publish anything else.
		// State stays in place on failure so Retry/Telegraph remain tappable.
		if (action === 'telegraph') {
			if (!canOfferTelegraph(downloadUrl, downloadPlatform || '') || (!isAdmin && isBlockedDomain(downloadUrl, true))) {
				await ctx.answerCallbackQuery({ text: t(locale, 'callback.session_expired') });
				return;
			}
			await ctx.answerCallbackQuery();
			if (msgId) {
				await bot.api.editMessageText(chatId, msgId, t(locale, 'download.telegraph_creating')).catch(() => {});
			}
			const outcome = await createTelegraphFromUrl(downloadUrl, telegraphToken);
			if (!outcome.ok) {
				const key = outcome.reason === 'no_content' ? 'download.telegraph_no_content' : 'download.telegraph_failed';
				const keyboard = new InlineKeyboard().text(t(locale, 'download.btn_retry'), 'dl:retry');
				if (msgId) {
					await bot.api
						.editMessageText(chatId, msgId, t(locale, key), { reply_markup: keyboard })
						.catch(() => bot.api.sendMessage(chatId, t(locale, key), { reply_markup: keyboard }).catch(() => {}));
				}
				return;
			}
			await clearAdminState(db, stateOwner);
			const { telegraphUrl, title, cover, previewText } = outcome.result;
			// Formatted HTML like the thread follow-up: bold title, italic
			// description, Telegraph link (the pinned preview), original link.
			const doneLines = [t(locale, 'download.telegraph_title', { title: escapeHtml(title) })];
			if (previewText) {
				const clipped = previewText.length > 300 ? `${previewText.slice(0, 297).trimEnd()}…` : previewText;
				doneLines.push(`<i>${escapeHtml(clipped)}</i>`);
			}
			doneLines.push(t(locale, 'download.telegraph_done', { title: escapeHtml(title), url: telegraphUrl }).split('\n\n')[1]);
			doneLines.push(t(locale, 'download.telegraph_source', { url: downloadUrl }));
			const doneText = doneLines.join('\n\n');
			// Like X threads: cover photo first, then the Telegraph link in its
			// own text message. Instant View only attaches to a link-preview
			// message — a link buried in a photo caption opens as an external
			// link instead, so the preview URL is pinned explicitly here.
			if (cover) {
				await bot.api
					.sendPhoto(chatId, cover, {
						caption: t(locale, 'download.telegraph_title', { title: escapeHtml(title) }),
						parse_mode: 'HTML',
					})
					.catch(() => null);
			}
			await bot.api
				.sendMessage(chatId, doneText, {
					parse_mode: 'HTML',
					link_preview_options: { url: telegraphUrl, prefer_large_media: true },
				})
				.catch(() => {});
			if (msgId) await bot.api.deleteMessage(chatId, msgId).catch(() => {});
			return;
		}

		// YouTube MP3 — available to all users
		if (action === 'yt:mp3' && mp3Url) {
			await clearAdminState(db, stateOwner);
			await ctx.answerCallbackQuery();
			await downloadAndSendMedia(bot, chatId, mp3Url, downloadPlatform || 'YouTube', 'auto', msgId, true, {
				db,
				analytics: env.ANALYTICS,
				userId,
				mediaType: 'audio',
				mediaTitle,
				firstName,
				username,
				locale,
				originalUrl: downloadUrl,
				telegraphToken,
			});
			return;
		}

		// Video of the same link, offered after an audio download — available to
		// all users. Re-runs the original URL in auto mode, mirroring the MP3
		// button above.
		if (action === 'video') {
			await clearAdminState(db, stateOwner);
			await ctx.answerCallbackQuery();
			await downloadAndSendMedia(bot, chatId, downloadUrl, downloadPlatform || 'YouTube', 'auto', msgId, undefined, {
				db,
				analytics: env.ANALYTICS,
				userId,
				firstName,
				username,
				locale,
				originalUrl: downloadUrl,
				telegraphToken,
			});
			return;
		}

		// A ladder tap that outlived its stored qualities must say so, not fall through to the
		// generic handler below and silently re-download the original.
		if (perUserAction && action !== 'yt:mp3' && !qualities?.length) {
			await ctx.answerCallbackQuery({ text: t(locale, 'callback.session_expired') });
			return;
		}

		// Quality ladder — expand the button into the full list of renditions.
		// State is left in place so the list can be reopened and picked from more than once.
		if (action === 'q' && qualities?.length) {
			await ctx.answerCallbackQuery();
			const keyboard = new InlineKeyboard();
			qualities.forEach((q, index) => {
				keyboard.text(q.size ? `${q.quality} · ${q.size}` : q.quality, `dl:q:${index}`);
				if (index % 2 === 1) keyboard.row();
			});
			if (msgId) await bot.api.editMessageReplyMarkup(chatId, msgId, { reply_markup: keyboard });
			return;
		}

		// Quality ladder — send the chosen rendition. A rung that carries a URL is already a
		// direct CDN link, so it re-sends rather than re-running the extractor. A rung with no
		// URL was never resolved (Facebook, where each rendition costs another extractor call):
		// re-run the original link in that rung's mode instead.
		if (action.startsWith('q:') && qualities?.length) {
			const picked = qualities[Number(action.slice(2))];
			if (!picked) {
				await ctx.answerCallbackQuery({ text: t(locale, 'callback.session_expired') });
				return;
			}
			await ctx.answerCallbackQuery();
			await downloadAndSendMedia(
				bot,
				chatId,
				picked.url ?? downloadUrl,
				downloadPlatform || 'X',
				picked.url ? 'auto' : (picked.mode ?? 'auto'),
				undefined,
				picked.url !== undefined,
				{
					db,
					analytics: env.ANALYTICS,
					userId,
					mediaType: 'video',
					mediaTitle,
					firstName,
					username,
					locale,
					originalUrl: downloadUrl,
					telegraphToken,
				},
			);
			return;
		}

		// Cancel
		if (action === 'cancel') {
			await clearAdminState(db, adminId);
			await ctx.answerCallbackQuery({ text: t(locale, 'callback.cancelled') });
			if (msgId) await bot.api.editMessageText(chatId, msgId, t(locale, 'callback.cancelled'));
			return;
		}

		await clearAdminState(db, stateOwner);
		await ctx.answerCallbackQuery();

		let mode: 'auto' | 'audio' | 'hd' | 'sd' = 'auto';

		if (action === 'retry') {
			mode = (state.context?.downloadMode as 'auto' | 'audio' | 'hd' | 'sd') || 'auto';
		} else if (action === 'audio') {
			mode = 'audio';
		} else if (action === 'hd') {
			mode = 'hd';
		} else if (action === 'sd') {
			mode = 'sd';
		} else if (action === 'video') {
			mode = 'auto';
		} else if (action.startsWith('yt:') && qualities) {
			const selectedQuality = action.slice(3);
			const match = qualities.find((q) => q.quality === selectedQuality);
			// YouTube rungs are always resolved to a URL up front; one without it is not sendable,
			// so fall through to a plain re-download rather than passing undefined along.
			if (match?.url) {
				const mediaType = selectedQuality === 'Audio' ? ('audio' as const) : ('video' as const);
				await downloadAndSendMedia(bot, chatId, match.url, downloadPlatform || 'YouTube', 'auto', msgId, true, {
					db,
					adminId,
					analytics: env.ANALYTICS,
					userId: adminId,
					mediaType,
					mediaTitle,
					firstName,
					username,
					locale,
					originalUrl: downloadUrl,
					telegraphToken,
				});
				return;
			}
			mode = 'auto';
		}

		// A guest's retry runs as a guest: own id for stats and moderation, no admin privileges.
		if (!isAdmin) {
			await downloadAndSendMedia(bot, chatId, downloadUrl, downloadPlatform || 'Unknown', mode, msgId, undefined, {
				guestMode: true,
				db,
				analytics: env.ANALYTICS,
				userId,
				firstName,
				username,
				locale,
				telegraphToken,
				openaiApiKey: env.OPENAI_API_KEY,
			});
			return;
		}

		await downloadAndSendMedia(bot, chatId, downloadUrl, downloadPlatform || 'Unknown', mode, msgId, undefined, {
			db,
			adminId,
			analytics: env.ANALYTICS,
			userId: adminId,
			firstName,
			username,
			locale,
			telegraphToken,
		});
	});
}
