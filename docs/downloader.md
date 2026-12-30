# Downloader reference

The downloader uses a **Provider Registry + Strategy Pattern**. `media-downloader.ts` is a thin entry point that delegates to platform-specific providers via `ProviderRegistry`.

**Adding a new platform:**

1. Create `src/services/downloader/platforms/<name>.ts` implementing `IDownloaderProvider`
2. Register it in `media-downloader.ts` inside the `ProviderRegistry` constructor
3. Add URL patterns to `src/utils/url-detector.ts` if needed for the picker flow

**Key modules:**

- `btch-client.ts`: all HTTP calls to the btch API go through here. Races the 4 backends in parallel (first usable answer wins) and handles timeouts and limit/maintenance detection. Never call `fetch` against btch servers directly.
- `aio-parser.ts`: `tryAIO` is the shared fallback used by most platforms. `parseAioGallery` and `parseLinksSection` are the extracted helpers that eliminate duplicated response-parsing logic.
- `media-helpers.ts`: pure utility functions (no side effects, fully unit-tested). Also holds `BROWSER_UA` and `metaContent` (reads an `<meta property|name>` tag in either attribute order) for providers that read a page directly.
- `IDownloaderProvider`: each platform implements `download(url, mode)` and optionally `fetchInfo(url)` for picker UIs (TikTok, Facebook).

**Fallback pattern used by most platforms:**

```
try AIO (richer data, caption, gallery) → fallback to platform-specific btch endpoint → error
```

**Direct-first platforms:** where the share page itself carries the media URL, the provider fetches it with `BROWSER_UA` and parses it before touching btch/AIO, returning `null` on any miss so the fallbacks run. Verified this way: Pinterest, CapCut, SnackVideo. Checked and not viable (empty JS shell, login wall or blocked): Instagram, Threads, YouTube, Facebook. TikTok's page works but its mp4 needs the page's cookies, so Telegram cannot fetch it by URL (the Worker would have to download the bytes).

- **Pinterest**: video `.mp4` via regex over the page (`v1.pinimg.com/videos/...mp4`, 720p preferred); photo is the `/originals/` URL matching the og:image hash. Pinterest sometimes serves a video pin's page with only the `.m3u8`, so a page with HLS but no mp4 is refetched (3 attempts) and never sent as its thumbnail. A dead pin redirects to the homepage, which counts as a miss.
- **CapCut**: `og:video:url`; an empty `og:title` means a removed template (placeholder video) and counts as a miss.
- **SnackVideo**: the page's `contentUrl` (VideoObject), else the first `video-0` player; the page also lists other videos' mp4s.

X is the exception: `FxTwitter API (primary, one retry) → VxTwitter API`. btch was removed from this chain — both its endpoints answer empty for X posts. FxTwitter is used first because it returns full tweet text, per-video thumbnails, and properly separated `videos[]`/`photos[]` arrays; VxTwitter is the independent media-only fallback. See `docs/FxEmbed-API.md`.

**Generic web pages:** a link that is neither a known platform post nor a
direct file/media URL gets a "Create Telegraph Page" button on the failure
message (bot only, never automatic). Tapping it fetches the page, extracts
the readable body (`web-page.ts`: `<article>`/`<main>` scope, chrome
stripped, no new dependency), and publishes it to Telegraph with source
attribution, reusing the X Article block model. Pages with too little
readable text (JS shells, login walls) report that instead of publishing.

## Per-platform behaviour

**Supported platforms:** TikTok, Instagram, X/Twitter, YouTube, Facebook, Threads, SoundCloud, Spotify, Pinterest, Douyin, GitHub, Google Drive, MediaFire, CapCut, SnackVideo, Internet Archive, Sci-Hub, SharePoint / OneDrive

**Platform-specific UX:**

- **GitHub**: public repos, folders and files need no token. With the `GITHUB_TOKEN` secret set, the bot uses it for every user (higher rate limits) except for repos owned by an account in `GITHUB_PRIVATE_OWNERS` (`wrangler.jsonc`), which only the admin reads, so those private repos (whole-repo zip, `/tree/` folder, `/blob/` file) download for the admin and fail for everyone else. With `GITHUB_PRIVATE_OWNERS` empty the token is admin-only. The token never reaches the API or MCP endpoints. Use a fine-grained token with `Contents: Read-only`. Code: `github-private.ts`, `GitHubProvider`.
- **YouTube**: fetches quality list, shows picker (up to 4 + Audio button). The "mp3" btch returns is a proxy link around a googlevideo audio stream that is usually WebM/Opus (itag 249), not MP3; the provider names the file with the true extension (`youtubeAudioExt`), and `send-media.ts` sniffs the bytes and delivers WebM/Ogg audio as a document — Telegram's sendAudio accepts only MP3/M4A and rejects those containers, which is what used to break YouTube audio downloads.
- **TikTok**: slideshows auto-download; videos show Video/Audio picker
- **Facebook**: shows HD/SD picker if multiple qualities available
- **Instagram Stories**: fetched via RSSHub/picnob.info; sent in media groups of 4. `/story` command available to all users (accepts `@username`, plain username, or URL). Optional custom footer via `/footer` (admin).
- **Instagram captions**: no extraction stage returns one, so `instagram-caption.ts` reads `og:description` from the public post page, in parallel with extraction. It needs `Accept: text/html` and `Sec-Fetch-Mode: navigate`, else Instagram serves a JS shell. Any failure yields no caption and never fails the download. About 1 in 30 requests from one IP is redirected to the login page (tested 2026-11-21, no sustained throttling).
- **SoundCloud / Spotify**: audio auto-download
- **Internet Archive**: `archive.org/details|download|stream|embed/<id>` resolved through `archive.org/metadata/<id>`; sends the first PDF (EPUB/text if there is none). Multi-file items (e.g. a 7-volume book) also carry `fileOptions`: the most-needed formats per volume — PDF, EPUB, FULL TEXT (DjVuTXT), Page Numbers JSON, plus MP4/MP3/FLAC for audio/video items — and every other public file type the item carries (TEXT PDF, DAISY, DjVu XML, hOCR, JP2 ZIP, LCP EPUB, torrent, unknown formats under their own label) in an `other` group, excluding only metadata dumps and the cover tile. The bot offers them after the main file as a format → volume picker (`dl:files` → `dl:file:<n>`), main formats first with the rest behind an Other Files button (`dl:files:other`); API/MCP get the list inline. Direct `ia*.us.archive.org/<n>/items/<id>/<file>` links pass through as-is; borrow-only items return an `unsupported` error. Large PDFs follow the usual >20MB/>50MB paths in `send-media.ts`.
- **Sci-Hub**: papers by DOI — a `doi.org` link, a `sci-hub.se|.st|.ru|.ee|.al|.gd` or `sci-net.xyz` link, or a bare DOI (the detector rewrites it to its doi.org link). The mirrors serve the article page anonymously; its `citation_pdf_url` meta tag names the PDF, which is sent as a document with title, journal and size in the caption. Sources are tried in order (the six mirrors, then Sci-Net): a 404 means that source does not hold the paper, while a DDoS-Guard 403 or the ALTCHA robot check counts as `rate_limited` so the auto-retry can help. The .ee/.al/.gd family is a separate mirror network whose pages carry the PDF in an iframe on sci.bban.top; it answers when the canonical mirrors bot-wall datacenter egress (as they do to the deployed Worker). Sci-Net serves its page anonymously for papers its members already hold (PDF in an iframe; unheld papers bounce to the login page), and mirrors redirect some DOIs there, so relative PDFs resolve against the final host. Behind its login (a plain form POST — no signing) it may hold more, so with the `SCI_NET_USERNAME` / `SCI_NET_PASSWORD` secrets set it is tried once more, logged in, at the end; registration there is invite-only. Large PDFs follow the usual >20MB/>50MB paths in `send-media.ts`.
- **MediaFire**: files flagged by VirusTotal sit behind a "Download Anyway" malware advisory; do not automate past it.
- **SharePoint / OneDrive**: anonymous "Anyone with the link" shares only — no
  login, no user cookies. A share link is resolved through the OneDrive shares
  API (`api.onedrive.com/v1.0/shares/{u!token}/root`); a folder first tries
  its server-side zip (`/root/content`, probed with HEAD so no bytes pass
  through the Worker — the probe must report a size, or it falls back) and
  then enumerates the children, recursing into subfolders, at most 10 files.
  Files over Telegram's 50 MB cap are not sent; their direct download URLs
  go in the caption instead, the existing "too large" pattern. When the
  shares API refuses a link, the SharePoint REST flow borrowed from
  sharept-dl (Neal-Ding/sharept-dl, MIT) takes over: GET the link, follow
  the 302 chain, enumerate with `GetFolderByServerRelativeUrl`, and download
  the bytes through the Worker, since those download URLs only work with
  the anonymous session cookie the chain sets. REST folder downloads buffer
  every file at once, so their running total is capped at 40 MB for Worker
  memory. Links that need sign-in — including `onedrive.aspx?id=` page URLs
  to unshared folders — get a bilingual error telling the user to share as
  "Anyone with the link" and send the share link instead.
- **All others**: auto-download best quality

**Guest mode:** Guests get automatic downloads only: no Pickers, no stored state. SoundCloud and Spotify force `audio`; everything else uses `auto`.

**Send strategy:** URL-first, see `docs/adr/0001-url-first-send.md`. `directMediaUrl` is stored in flow state for the `dl:confirm` callback.

**Flow state:** `AdminState` per user, 1h TTL, kept by `storage/session-store.ts`. Actions: `downloading_media`, `awaiting_broadcast`, `awaiting_story_username`. The `awaiting_story_username` action is set per-user (not just admin) so any user can use the two-step `/story` flow.

## Data flow

1. User sends URL → `text-input-handler.ts` detects platform
2. YouTube/TikTok/Facebook → show quality picker, store flow state
3. Other platforms → call `downloadAndSendMedia` directly
4. Callback (`dl:*`) → read flow state → download → send to chat
