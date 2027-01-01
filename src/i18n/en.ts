export const en = {
	// --- /start command (admin) ---
	'start.admin.greeting': 'Hi {firstName}! 👋\n\n',
	'start.admin.body':
		'<b>Media Download Bot — Admin</b>\n\n' +
		'Send any supported URL to download media.\n\n' +
		'<b>Platforms:</b>\n' +
		'• YouTube — Auto-download video (🎵 MP3 button after)\n' +
		'• TikTok — Video/Audio picker (slideshows auto-download)\n' +
		'• Facebook — HD/SD picker when available\n' +
		'• Instagram — Auto-download\n' +
		'• X — Auto-download\n' +
		'• Threads — Auto-download\n' +
		'• SoundCloud — Audio\n' +
		'• Spotify — Audio\n' +
		'• Pinterest — Auto-download\n' +
		'• GitHub — Download repo as ZIP (or file directly)\n' +
		'• SharePoint / OneDrive — Download shared files and folders (folders as ZIP when available)\n\n' +
		'<b>Admin commands:</b>\n' +
		'/setchannel @username — Set subscription channel\n' +
		'/setfreeuses {count} — Set free downloads limit\n' +
		'/adminstats — View detailed statistics\n' +
		'/stats — View usage statistics\n' +
		'/footer [text|clear] — Set Instagram caption footer\n' +
		'/lang — Change bot language\n' +
		'/cancel — Cancel current action\n' +
		'/block {userId} — Block a user\n' +
		'/unblock {userId} — Unblock a user\n' +
		'/allowlist — Manage whitelisted domains\n' +
		'/broadcast — Send a message to all users\n' +
		'/help — Full details',

	// --- /start command (guest) ---
	'start.guest.body':
		'<b>Media Download Bot</b>\n\n' +
		"Send a URL from any supported platform and I'll download the media for you.\n\n" +
		'<b>Supported:</b> TikTok, Instagram, X, YouTube, Facebook, Threads, SoundCloud, Spotify, Pinterest, GitHub, MediaFire, CapCut, SnackVideo, Internet Archive, Sci-Hub (papers by DOI), SharePoint / OneDrive\n',
	'start.guest.channel_line': '\n⚡ <b>{freeUses} free downloads</b> — then join {channel} to keep going.\n',
	'start.guest.help_hint': '\n/help — More info',

	// --- /help command (admin) ---
	'help.admin.body':
		'<b>How to use — Admin</b>\n\n' +
		'Send any supported URL. TikTok and Facebook show quality pickers; all others auto-download.\n\n' +
		'• <b>YouTube</b> — Auto-downloads video, offers 🎵 MP3 button\n' +
		'• <b>TikTok</b> — Video/Audio (slideshows skip the picker)\n' +
		'• <b>Facebook</b> — HD/SD when multiple qualities available\n' +
		'• <b>Instagram Stories</b> — Send a story URL\n' +
		'• <b>SharePoint / OneDrive</b> — Shared files and folders; folders arrive as ZIP when available\n' +
		'• Large files (&gt;50MB) show the direct URL to download manually\n\n' +
		'<b>Admin commands:</b>\n' +
		'<code>/setchannel</code> @username — Require users to join a channel after {freeUses} free downloads.\n' +
		'<code>/setfreeuses</code> {count} — Change the number of free downloads allowed.\n' +
		'<code>/stats</code> or <code>/adminstats</code> — View bot usage statistics.\n' +
		'<code>/footer</code> [text|clear] — Set or clear the Instagram caption footer.\n' +
		'<code>/lang</code> — Change bot language.\n' +
		'<code>/cancel</code> — Cancel the current download flow.\n' +
		'<code>/block</code> {userId} — Block a user from using the bot.\n' +
		'<code>/unblock</code> {userId} — Restore access for a user.\n' +
		'<code>/allowlist</code> — View and remove whitelisted domains.\n' +
		'<code>/broadcast</code> — Send a message to all users.',

	// --- /help command (guest) ---
	'help.guest.body':
		'<b>How to use</b>\n\n' +
		'Send a URL and the bot downloads it for you.\n' +
		'Large files (&gt;50MB) show the direct URL to download manually.',
	'help.guest.free_tier': '\n<b>Free tier:</b> {freeUses} downloads — then join {channel} to keep using the bot.',
	'help.name_prefix': "{firstName}, here's how it works:\n\n",

	// --- /cancel ---
	'cancel.done': 'Cancelled.',

	// --- text-input-handler ---
	'input.already_downloading': '⏳ Already processing your download, please wait...',
	'input.btn_cancel_download': '✖️ Cancel',
	'input.stale_lock_done': '✅ Done! Send the link again if you still need it.',
	'input.no_action': 'No active action. Send a supported URL to download media.',
	'input.fetching_post': 'Fetching post info...',
	'input.fetching_video': 'Fetching video info...',
	'input.choose_format': '<b>{platform}</b> — Choose format:',
	'input.choose_quality': '<b>{platform}</b> — Choose quality:',
	'input.btn_video': 'Download Video',
	'input.btn_audio': 'Download Audio',

	// --- download-and-send ---
	'download.status': 'Downloading {modeText} from {platform}...',
	'download.status_stories': 'Fetching {userLink} stories...',
	'download.mode_audio': 'audio',
	'download.mode_media': 'media',
	'download.done': '✅ Done.',
	'download.done_info': 'Done. ({info})',
	'download.sent_album': 'Sent {count} items as album.',
	'download.failed': '❌ Download failed. The link may be private, deleted, or unsupported.\n<code>{url}</code>\n<i>Error: {error}</i>',
	'download.youtube_live':
		'🔴 This is a live stream that is still on air, so only a few seconds of it can be downloaded right now.\n<code>{url}</code>\n<i>Send the link again after the broadcast ends and YouTube has the replay ready.</i>',
	'download.youtube_live_maybe':
		"⏳ Couldn't get this video yet. If it's a live stream that is still on air, it can't be downloaded until the broadcast ends.\n<code>{url}</code>\n<i>Send it again after the stream ends, or tap Retry if it's already over.</i>",
	'download.processing_retry':
		'⏳ YouTube is still processing this video — this can take a moment the first time.\n<code>{url}</code>\n<i>Tap Retry in a few seconds.</i>',
	'download.delay_retry':
		'⏳ This is taking longer than usual and the download timed out.\n\nYour link looks fine — the delay is on the download servers, not on your side.\n<code>{url}</code>\n<i>Tap 🔄 Retry — it usually works on the second try.</i>',
	'download.busy_retry':
		'🕒 The download servers are busy right now, so this attempt failed.\n\nYour link looks fine — nothing is wrong with it.\n<code>{url}</code>\n<i>Wait a few seconds, then tap 🔄 Retry.</i>',
	'download.no_media': '😕 No media found. The post may be private or deleted.\n{url}',
	'download.sensitive_blocked': '🔞 This post is marked as sensitive content and cannot be downloaded.',
	'download.error': '⚠️ Something went wrong. Please try again in a moment.\n{url}',
	'download.too_large': '😔 File too large for Telegram (50MB limit). Use the link below to download it directly.',
	'download.too_large_name': "😔 Sorry {firstName}, this file exceeds Telegram's 50MB limit. Use the link below to download it directly.",
	'download.too_large_limit': '😔 File too large for Telegram (50MB limit). Use the link below to download it directly.',
	'download.too_large_limit_name':
		"😔 Sorry {firstName}, this file exceeds Telegram's 50MB limit. Use the link below to download it directly.",
	'download.file_name': '📄 <b>Name:</b> {name}',
	'download.file_size': '📦 <b>Size:</b> {size}',
	'download.file_type': '🎞 <b>Type:</b> {type}',
	'download.type_video': 'Video',
	'download.type_audio': 'Audio',
	'download.type_photo': 'Photo',
	'download.type_document': 'Document',
	'download.copy_url_hint': 'Copy the URL below, then send the link to @urluploadxbot',
	'download.browser_hint': 'Or <a href="{url}">click here</a> to download it directly from your browser.',
	'download.btn_urluploadxbot': '🤖 Send to @urluploadxbot',
	'download.btn_browser': '🌐 Open in Browser',
	'download.downgraded': "⚠️ {best} was {size} — over Telegram's 50MB limit, so {picked} was sent instead.",
	'download.btn_mp3': '🎵 Extract Audio',
	'download.btn_live_photos': '🎞 Live Photos',
	'download.btn_full_resolution': '📁 Full Resolution',
	'download.live_none': 'No live photos in this post.',
	'download.btn_video': '🎬 Download Video',
	'download.btn_pdf': '📄 Get PDF',
	'download.btn_epub': '📖 Get EPUB',
	'download.btn_more_files': '📚 More Files ({count})',
	'download.btn_other_files': '🗂 Other Files ({count})',
	'download.btn_back': '⬅️ Back',
	'download.btn_other_quality': '🎚 Other quality',
	'download.btn_retry': '🔄 Retry Download',
	'download.btn_telegraph': '📄 Create Telegraph Page',
	'download.telegraph_creating': '📄 Reading the page and creating a Telegraph page…',
	'download.telegraph_title': '📄 <b>{title}</b>',
	'download.telegraph_done': '📄 <b>{title}</b>\n\n🔗 <a href="{url}">Read on Telegraph</a>',
	'download.telegraph_source': '🌐 <a href="{url}">Original page</a>',
	'download.telegraph_no_content':
		'😕 No readable article text found on that page — it may need JavaScript or a login, so a Telegraph page cannot be created from it.',
	'download.telegraph_failed': '❌ Could not create the Telegraph page. Please try again in a bit.',
	'download.btn_report_admin': '📬 Report Issue',
	'download.contact_admin': 'Need help? Join our support channel @dawo5d or contact the admin @Daw5d.',
	'download.report_sent': '✅ Your report has been recorded.',
	'download.admin_error_report':
		'🚨 <b>Failed Download Report</b>\n\n👤 User: {user}\n📱 Platform: {platform}\n🔗 URL: <code>{url}</code>\n❌ Error: <code>{error}</code>',

	// --- callbacks ---
	'callback.session_expired': '⏱ Session expired. Please send the link again to start fresh.',
	'callback.cancelled': 'Cancelled.',

	// --- subscription gate ---
	'gate.blocked':
		"🔒 Free limit reached\\. You've used your {freeUses} free downloads\\!\n\n" +
		'Join our channel to continue downloading:\n' +
		'👉 [t\\.me/{channelName}](https://t.me/{channelName})',
	'gate.btn_join': '📢 Join Channel',
	'gate.btn_verify': '✅ Verify Subscription',

	// --- subscription callbacks ---
	'gate.access_granted_alert': '✅ Access granted!',
	'gate.welcome_alert': '✅ Welcome! You can now use the bot.',
	'gate.subscribed':
		"✅ *Access granted\\!*\n\nYou're subscribed to [{channel}](https://t.me/{channelName})\\.\nSend a URL to download media\\.",
	'gate.not_joined': "⚠️ Looks like you haven't joined yet. Join the channel first, then tap Verify.",
	'gate.verify_failed': "⚠️ Couldn't verify your subscription. Make sure you've joined, then try again.",

	// --- bot-factory errors ---
	'error.callback': '⚠️ Something went wrong. Please try again.',
	'error.general': '⚠️ Something went wrong. Please try again.',
	'error.unauthorized': 'Unauthorized',

	// --- admin commands ---
	'setchannel.usage': 'Usage: /setchannel @channelname',
	'setchannel.bot_info_fail': "⚠️ Couldn't fetch bot details. Please try again.",
	'setchannel.not_admin':
		"⚠️ I'm in *{channel}* but I'm not an administrator there\\.\n\n" + 'Please promote me to admin in the channel, then try again\\.',
	'setchannel.not_found':
		"❌ Could not find channel *{channel}* or I don't have access\\.\n\n" +
		'Make sure:\n' +
		'1\\. The channel exists\n' +
		'2\\. You added me as an administrator',
	'setchannel.success':
		'✅ Required channel set to [{channel}](https://t.me/{channelName})\\.\n\n' +
		'Users will need to join it after {freeUses} free downloads\\.',
	'setfreeuses.usage': 'Usage: /setfreeuses {number}',
	'setfreeuses.success': '✅ Free uses limit updated to <b>{count}</b>.',
	'setfreeuses.invalid': '⚠️ Please enter a valid number.',

	// --- /lang command ---
	'lang.current': '🌐 Current language: <b>{language}</b>',
	'lang.pick': 'Choose your language:',
	'lang.changed': '✅ Language changed to <b>{language}</b>.',

	// --- /mode command ---
	'mode.current': '🎬 Preferred download mode: <b>{mode}</b>',
	'mode.pick': 'Choose what the bot downloads when you send a link (MP3 applies to YouTube and TikTok):',
	'mode.changed': '✅ Download mode set to <b>{mode}</b>. New links will download as {mode} where available.',
	'mode.save_failed': '⚠️ Could not save yet — the database update has not run. Try again in a bit.',
	'mode.video': '🎬 Video',
	'mode.mp3': '🎵 MP3',

	// --- /stats command (admin only) ---
	'stats.header': '📊 <b>Bot Statistics</b>',
	'stats.start_users': '🚀 Users started bot: <b>{count}</b>',
	'stats.links': '📥 Links submitted: <b>{count}</b>',
	'stats.success': '✅ Successful: <b>{count}</b> ({rate}%)',
	'stats.errors': '❌ Errors: <b>{count}</b>',
	'stats.users': '👥 Unique downloaders: <b>{count}</b>',
	'stats.today': '📅 Today: <b>{links}</b> links · <b>{success}</b> ✅ · <b>{errors}</b> ❌',
	'stats.platforms_header': '📱 <b>Top Platforms:</b>',
	'stats.no_data': 'No statistics yet. Send some links to start tracking.',
	'stats.admin_only': '🔒 This command is for admins only.',
	'stats.gate_header': '🚪 <b>Subscription Gate:</b>',
	'stats.gate_shown': '🔒 Gate shown: <b>{count}</b>',
	'stats.gate_verified': '✅ Verified: <b>{count}</b> ({rate}%)',
	'stats.gate_still_blocked': '↩️ Still blocked: <b>{count}</b>',
	'stats.channel_subscribers': '📢 Channel: {channel} · <b>{count}</b> subscribers',
	'stats.btn_daily': '📅 Daily',
	'stats.btn_hourly': '⏰ Hourly',
	'stats.btn_history': '📋 History',
	'stats.btn_gate': '🚪 Gate',
	'stats.btn_users': '👥 Users',
	'stats.btn_blocked': '🚫 Blocked',
	'stats.btn_failed': '❌ Failed',
	'stats.btn_back': '⬅️ Back',
	'stats.daily_header': '📅 <b>Daily Stats — Last 7 Days</b>',
	'stats.today_label': 'Today',
	'stats.yesterday_label': 'Yesterday',
	'stats.daily_row': '<b>{label}:</b> {links} links · {success} ✅ · {errors} ❌',
	'stats.daily_row_empty': '<b>{label}:</b> —',
	'stats.daily_summary': '7-day total: <b>{links}</b> links · <b>{success}</b> ✅ ({rate}%)',
	'stats.hourly_header': '⏰ <b>Downloads by Hour (UTC)</b>',
	'stats.hourly_peak': '🏆 Peak: <b>{hour}:00 UTC</b> ({count} downloads)',
	'stats.hourly_no_data': 'No hourly data yet.',
	'stats.history_header': '📋 <b>Recent Downloads</b>',
	'stats.no_history': 'No download history yet.',
	'stats.blocked_header': '🚫 <b>Blocked Users</b>',
	'stats.no_blocked': 'No users are blocked.',
	'stats.unblock_hint': '<i>Use /unblock {userId} to unblock a user.</i>',
	'stats.failed_header': '❌ <b>Failed Downloads</b>',
	'stats.no_failed': 'No failed downloads recorded.',
	'stats.gate_funnel_header': '🚪 <b>Gate Conversion Funnel</b>',
	'stats.gate_funnel_shown': '🔒 Gate shown: <b>{count}</b>',
	'stats.gate_funnel_verified': '✅ Verified: <b>{verified}</b>',
	'stats.gate_funnel_blocked': '❌ Still not subscribed: <b>{count}</b>',
	'stats.gate_funnel_rate': '📊 Conversion rate: <b>{rate}%</b>',
	'stats.gate_today': '📅 Today: <b>{blocked}</b> blocked · <b>{verified}</b> verified',
	'stats.gate_no_data': 'No gate data yet. Set a channel with /setchannel first.',
	'stats.users_header': '👥 <b>User Overview</b>',
	'stats.users_activity': '📊 <b>By Activity:</b>',
	'stats.users_active_7d': '🟢 Active (7d): <b>{count}</b>',
	'stats.users_active_30d': '🟡 Recent (30d): <b>{count}</b>',
	'stats.users_inactive': '⚫ Inactive (30d+): <b>{count}</b>',
	'stats.users_power': '🏆 <b>Power Users (top 10):</b>',
	'stats.users_power_row': '{rank}. {userDisplay} — {count} ✅ · {failures} ❌ · {topPlatform}',
	'stats.users_no_data': 'No user data yet.',
	'stats.today_history_header': '📜 <b>Downloads Today</b>',

	// Daily summary — sent to the admin by the 23:00 Riyadh cron.
	'daily_summary.header': '📊 <b>Daily summary — {date}</b>',
	'daily_summary.links': '📥 Links today: <b>{links}</b>',
	'daily_summary.success': '✅ Successful: <b>{success}</b>',
	'daily_summary.errors': '❌ Failed: <b>{errors}</b>',
	'daily_summary.new_users': '🆕 New users today: <b>{count}</b>',
	'daily_summary.gate': '🚪 Gate: <b>{blocked}</b> blocked · <b>{verified}</b> verified',
	'daily_summary.top_platforms': '📱 <b>Top platforms:</b>',
	'daily_summary.top_users': '👥 <b>Top users:</b>',
	'daily_summary.row': '{name} — <b>{count}</b>',
	'daily_summary.top_failure': '⚠️ Most common failure: {reason} (<b>{count}</b>)',
	'daily_summary.empty': 'No downloads yet today.',
	'daily_summary.total': '📈 All time: <b>{links}</b> links · <b>{users}</b> users',

	// --- /block & /unblock commands ---
	'block.usage': 'Usage: /block {userId}',
	'block.invalid_id': '⚠️ Invalid user ID. Must be a number.',
	'block.success': '✅ User <code>{userId}</code> has been blocked.',
	'unblock.usage': 'Usage: /unblock {userId}',
	'unblock.success': '✅ User <code>{userId}</code> has been unblocked.',
	'unblock.not_found': '⚠️ User <code>{userId}</code> was not in the blocklist.',

	// --- blocked user message ---
	'input.blocked': "🚫 You've been blocked from using this bot.",
	'allowlist.header': '✅ <b>Whitelisted Domains</b>',
	'allowlist.empty': 'No domains are whitelisted yet.',
	'allowlist.removed': '🗑 <b>{hostname}</b> removed from allowlist.',
	'allowlist.not_found': '⚠️ Domain not found in allowlist.',
	'input.blocked_domain': "🚫 This link isn't allowed. If you think this is a mistake, tap the button below.",
	'input.blocked_domain_btn': '✋ Report Safe Content',
	'input.spotify_playlist_unsupported': "🎵 Spotify playlists and albums aren't supported — send a single track link instead.",
	'input.instagram_audio_unsupported': "🎵 Instagram sound pages aren't supported — send a reel that uses this sound instead.",
	'report.sent': '✅ Your report has been sent to the admin.',
	'report.admin_notify':
		'🚨 <b>Domain report</b>\n\nUser <b>{user}</b> (ID: <code>{userId}</code>) says this URL was wrongly blocked:\n<code>{url}</code>',

	// --- /broadcast command ---
	'broadcast.prompt': '📣 Type the message you want to broadcast to all users.\n\nUse /cancel to abort.',
	'broadcast.preview': '📣 <b>Broadcast Preview:</b>\n\n{message}\n\n<i>Send this to all users?</i>',
	'broadcast.btn_confirm': '✅ Send',
	'broadcast.btn_cancel': '❌ Cancel',
	'broadcast.sending': '📤 Sending to all users...',
	'broadcast.done': '✅ Broadcast sent to <b>{sent}</b> users. <b>{failed}</b> failed.',
	'broadcast.no_users': '⚠️ No users to broadcast to yet.',
	'broadcast.cancelled': '❌ Broadcast cancelled.',

	// --- /reply command ---
	'reply.usage': '⚠️ Usage: /reply <userId> <message>',
	'reply.sent': '✅ Message delivered to user.',
	'reply.failed': '❌ Failed to deliver. The user may have blocked the bot.',
	'reply.invalid_id': '❌ Invalid user ID.',
	'reply.prompt': '💬 Type your reply to user <code>{userId}</code>. It will be sent through the bot.\n\nUse /cancel to abort.',
	'reply.btn': '💬 Reply to User',

	// --- /logs command ---
	'logs.header': '📋 <b>Recent Failed Downloads</b>',
	'logs.empty': '✅ No recent failures.',

	// --- report dedup & retry ---
	'report.already_sent': '✅ Already reported. The admin has been notified.',
	'report.btn_retry_for_user': '🔁 Download for User',
	'report.retry_done': '✅ Media sent to user.',
	'report.retry_failed': '❌ Retry failed: {error}',
	'report.retry_expired': '⏱ Report expired. Ask user to send the link again.',

	// --- stats platform errors ---
	'stats.platform_errors_header': '❌ <b>Errors by Platform:</b>',
	'stats.failed_platform_row': '  {platform} {bar} <b>{errors}</b> failed of {attempts} ({rate}%)',
	'stats.failed_reason_row': '     ↳ {reason} ({count})',
	'stats.failed_recent_header': '📋 <b>Recent failures:</b>',

	// --- /story command ---
	'story.prompt':
		'📸 Send me an Instagram username or story link.\n\nExamples:\n<code>dawo5d</code>\n<code>@dawo5d</code>\n<code>instagram.com/stories/dawo5d/</code>',
	'story.invalid': "⚠️ Couldn't find an Instagram username in that. Send a username like <code>dawo5d</code> or a story link.",

	// --- /footer command ---
	'footer.current': '🔖 <b>Instagram footer:</b>\n<code>{text}</code>',
	'footer.none': '🔖 No Instagram footer set.\n\nUse <code>/footer your text</code> to set one.',
	'footer.set': '✅ Instagram footer set:\n<code>{text}</code>',
	'footer.cleared': '🗑 Instagram footer cleared.',
} as const;

export type TranslationKey = keyof typeof en;
export type Translations = Record<TranslationKey, string>;
