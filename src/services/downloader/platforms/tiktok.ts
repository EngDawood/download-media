import type { IDownloaderProvider } from '../../../types/downloader-provider';
import type { DownloaderMode, DownloaderResult, MediaItem } from '../../../types/downloader';
import { btchFetch } from '../btch-client';
import { fetchTikwm, tryTikwm, slideshowDocuments } from '../tikwm-client';
import { tryTiktokDirect } from '../tiktok-direct';
import { buildCaption, isUrl, decodeTiktokDirectUrl, detectMediaType } from '../media-helpers';
import { cobaltFetchMany } from '../cobalt-client';
import { log } from '../../../utils/logger';

/**
 * Motion clips attached to live-photo slides in a slideshow. cobalt marks
 * live slides as picker videos while stills come back as photos, so the
 * video items are exactly the live-photo clips. Empty when the post has
 * no live photos (or cobalt cannot read it).
 */
export async function fetchLivePhotoClips(url: string): Promise<MediaItem[]> {
	try {
		const items = await cobaltFetchMany(url, {}, 15_000);
		return items
			.filter((item) => item.pickerType === 'video' && isUrl(item.url))
			.map((item, index) => ({ type: 'video' as const, url: item.url, filename: `live-photo-${index + 1}.mp4` }));
	} catch (e) {
		log('warn', 'downloader:TikTok', 'live photo fetch failed', { error: (e as Error).message });
		return [];
	}
}

export class TikTokProvider implements IDownloaderProvider {
	readonly platforms = ['tiktok.com'];

	async download(url: string, mode: DownloaderMode): Promise<DownloaderResult> {
		const tikwm = await tryTikwm(url, mode);
		if (tikwm) return tikwm;

		// btch's TikTok endpoints time out or answer empty, so read the post page before them.
		const direct = await tryTiktokDirect(url, mode);
		if (direct) return direct;

		// cobalt serves TikTok photo slideshows as a picker of every image
		// (verified 2027-01-01 on a 34-image post tikwm/btch both missed
		// from the Worker). Ahead of btch, behind tikwm/direct.
		try {
			const items = await cobaltFetchMany(url, mode === 'audio' ? { downloadMode: 'audio', audioFormat: 'mp3' } : {}, 15_000);
			const photoUrls = items.filter((item) => isUrl(item.url) && item.pickerType === 'photo').map((item) => item.url);
			const media: MediaItem[] =
				mode !== 'audio' && photoUrls.length === items.length
					? slideshowDocuments(photoUrls)
					: items
							.filter((item) => isUrl(item.url))
							.map((item) => ({
								type: mode === 'audio' ? ('audio' as const) : item.pickerType === 'video' ? ('video' as const) : detectMediaType(item.url),
								url: item.url,
							}));
			if (media.length) return { status: 'success', media, caption: '' };
		} catch (e) {
			log('warn', 'downloader:TikTok', 'cobalt failed', { error: (e as Error).message });
		}

		try {
			const res = await btchFetch('tiktok', url);
			const data = res.data;
			if (data) {
				const caption = buildCaption(data.title);
				const thumbnail = data.cover || data.origin_cover;
				if (Array.isArray(data.images) && data.images.length > 0) {
					const photos = slideshowDocuments(
						data.images.map((img: any) => (typeof img === 'string' ? img : img?.url)).filter((u: any) => isUrl(u)),
					);
					if (photos.length) return { status: 'success', media: photos, caption, thumbnail };
				}
				if (mode === 'audio' && isUrl(data.music))
					return { status: 'success', media: [{ type: 'audio', url: data.music }], caption, title: data.title, thumbnail };
				if (isUrl(data.play)) {
					return {
						status: 'success',
						media: [{ type: 'video', url: data.play }],
						caption,
						thumbnail,
						mp3Url: isUrl(data.music) ? data.music : undefined,
					};
				}
			}
		} catch {
			/* fall through to ttdl */
		}

		const res = await btchFetch('ttdl', url);
		const caption = buildCaption(res.title);
		const thumb = isUrl(res.cover) ? res.cover : isUrl(res.thumbnail) ? res.thumbnail : undefined;
		const audio = Array.isArray(res.audio) && isUrl(res.audio[0]) ? decodeTiktokDirectUrl(res.audio[0]) || res.audio[0] : undefined;
		if (mode === 'audio' && audio)
			return { status: 'success', media: [{ type: 'audio', url: audio }], caption, title: res.title, thumbnail: thumb };
		if (Array.isArray(res.video) && isUrl(res.video[0])) {
			const video = decodeTiktokDirectUrl(res.video[0]) || res.video[0];
			return { status: 'success', media: [{ type: 'video', url: video }], caption, thumbnail: thumb, mp3Url: audio };
		}
		return { status: 'error', error: 'No TikTok media found', failureKind: 'gone' };
	}

	async fetchInfo(url: string): Promise<{ caption: string; isImagePost: boolean; audioAvailable: boolean } | null> {
		const tikwm = await fetchTikwm(url);
		if (tikwm) {
			return {
				caption: buildCaption(tikwm.title),
				isImagePost: Array.isArray(tikwm.images) && tikwm.images.length > 0,
				audioAvailable: isUrl(tikwm.music),
			};
		}
		try {
			const res = await btchFetch('tiktok', url);
			const data = res.data;
			if (data) {
				return {
					caption: buildCaption(data.title),
					isImagePost: Array.isArray(data.images) && data.images.length > 0,
					audioAvailable: isUrl(data.music),
				};
			}
		} catch {
			return null;
		}
		return null;
	}
}
