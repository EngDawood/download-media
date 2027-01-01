export interface DetectedUrl {
	url: string;
	platform: string;
}

const BLOCKED_DOMAINS = new Set([
	'pornhub.com',
	'xvideos.com',
	'xnxx.com',
	'xhamster.com',
	'redtube.com',
	'youporn.com',
	'tube8.com',
	'spankbang.com',
	'eporner.com',
	'thisvid.com',
	'fapello.com',
	'brazzers.com',
	'bangbros.com',
	'realitykings.com',
	'sex.com',
	'porn.com',
	'rule34.xxx',
	'onlyfans.com',
	'sexarab.com',
]);

const ADULT_HOSTNAME_PATTERN = /\b(porn|sex|xxx|nude|nudes|nsfw|hentai|erotic|adult|onlyfans|fap|xvideos|xnxx|xhamster|sexarab)\b/i;

// Strict mode (bot only). Brand names from BLOCKED_DOMAINS without the TLD, so mirrors on other TLDs (pornhub.org) are caught.
const BLOCKED_LABELS = new Set([...BLOCKED_DOMAINS].map((d) => d.slice(0, d.lastIndexOf('.'))));
// Unambiguous keywords: matched anywhere in the hostname (freeporn.com, xvideos2.net).
const ADULT_SUBSTRING_PATTERN = /porn|xxx|hentai|onlyfans|xvideos|xnxx|xhamster|sexarab/i;

// Strict mode path/query: whole tokens only (split on non-alphanumerics), so random IDs like YouTube's rarely match.
// "adult" and "fap" are left out here: too ambiguous in paths ("adult-education").
const ADULT_PATH_WORDS = new Set([
	'porn',
	'porno',
	'sex',
	'xxx',
	'nude',
	'nudes',
	'nsfw',
	'hentai',
	'erotic',
	'onlyfans',
	'blowjob',
	'handjob',
	'fuck',
	'fucks',
	'fucked',
	'fucking',
	'cumshot',
	'creampie',
	'pussy',
	'milf',
	'boobs',
	'orgasm',
	'masturbation',
	'masturbating',
	'threesome',
	'gangbang',
	'deepthroat',
	'bdsm',
]);

function safeDecode(s: string): string {
	try {
		return decodeURIComponent(s);
	} catch {
		return s;
	}
}

/**
 * Returns true if the URL's hostname is a known adult domain or contains adult content keywords.
 * With `strict`, also matches subdomains, other-TLD mirrors, embedded keywords (freeporn.com)
 * and adult keywords in the path or query (example.com/videos/porn/123).
 */
export function isBlockedDomain(url: string, strict = false): boolean {
	try {
		const parsed = new URL(url);
		const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
		if (BLOCKED_DOMAINS.has(hostname) || ADULT_HOSTNAME_PATTERN.test(hostname)) return true;
		if (!strict) return false;
		const labels = hostname.split('.');
		if (
			labels.some((_, i) => BLOCKED_DOMAINS.has(labels.slice(i).join('.'))) ||
			labels.slice(0, -1).some((l) => BLOCKED_LABELS.has(l)) ||
			ADULT_SUBSTRING_PATTERN.test(hostname)
		) {
			return true;
		}
		const tokens = safeDecode(parsed.pathname + parsed.search)
			.toLowerCase()
			.split(/[^a-z0-9]+/);
		return tokens.some((w) => ADULT_PATH_WORDS.has(w) || BLOCKED_LABELS.has(w));
	} catch {
		return false;
	}
}

// ---------------------------------------------------------------------------
// Per-platform URL normalization
// Converts variant/mobile/tracking URLs to a clean canonical form before
// passing to the btch API. This improves compatibility and avoids failures
// caused by extra query params or unsupported subdomains.
// ---------------------------------------------------------------------------

function normalizeYouTube(url: string): string {
	try {
		const u = new URL(url);
		// Short link: youtu.be/{videoId}
		if (u.hostname === 'youtu.be') {
			const videoId = u.pathname.slice(1).split('/')[0];
			if (videoId) return `https://www.youtube.com/watch?v=${videoId}`;
		}
		// Shorts: /shorts/{videoId}
		if (u.pathname.startsWith('/shorts/')) {
			const videoId = u.pathname.split('/')[2];
			if (videoId) return `https://www.youtube.com/watch?v=${videoId}`;
		}
		// Live: /live/{videoId}
		if (u.pathname.startsWith('/live/')) {
			const videoId = u.pathname.split('/')[2];
			if (videoId) return `https://www.youtube.com/watch?v=${videoId}`;
		}
		// Standard or mobile watch URL — strip all params except v=
		const videoId = u.searchParams.get('v');
		if (videoId) return `https://www.youtube.com/watch?v=${videoId}`;
	} catch {
		/* fall through */
	}
	return url;
}

function normalizeInstagram(url: string): string {
	try {
		const u = new URL(url);
		// Keep only /{type}/{shortcode}/ — strip igshid, img_index, hl, etc.
		const parts = u.pathname.split('/').filter(Boolean);
		if (parts.length >= 2) {
			// Preserve story ID: /stories/{username}/{storyId}/
			if (parts[0] === 'stories' && parts.length >= 3) {
				return `https://www.instagram.com/${parts[0]}/${parts[1]}/${parts[2]}/`;
			}
			return `https://www.instagram.com/${parts[0]}/${parts[1]}/`;
		}
	} catch {
		/* fall through */
	}
	return url;
}

function normalizeTikTok(url: string): string {
	try {
		const u = new URL(url);
		// Short links (vm / vt) — keep path only, no params
		if (u.hostname === 'vm.tiktok.com' || u.hostname === 'vt.tiktok.com') {
			return `https://${u.hostname}${u.pathname}`;
		}
		// All others (www / m) → www, path only, strip _t, _r, is_from_webapp, etc.
		return `https://www.tiktok.com${u.pathname}`;
	} catch {
		/* fall through */
	}
	return url;
}

function normalizeFacebook(url: string): string {
	try {
		const u = new URL(url);
		// Short links — keep as-is
		if (u.hostname === 'fb.watch') return url;
		// Normalize mobile / web variants → www
		// watch/?v= URLs need the v param preserved
		if (u.pathname.startsWith('/watch')) {
			const v = u.searchParams.get('v');
			return v ? `https://www.facebook.com/watch/?v=${v}` : `https://www.facebook.com/watch/`;
		}
		// All other paths (reel, share/r, share/v, username/videos) — path only
		return `https://www.facebook.com${u.pathname}`;
	} catch {
		/* fall through */
	}
	return url;
}

function normalizeGitHub(url: string): string {
	try {
		const u = new URL(url);
		const parts = u.pathname.split('/').filter(Boolean);
		if (parts.length < 2) return url;
		const [owner, repo] = parts;
		// /owner/repo/blob/branch/path/to/file → raw file URL (direct download)
		if (parts.length >= 5 && parts[2] === 'blob') {
			const branch = parts[3];
			const filePath = parts.slice(4).join('/');
			return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
		}
		// /owner/repo/tree/branch/subpath — keep original URL; GitHubProvider downloads just this folder
		if (parts.length >= 5 && parts[2] === 'tree') {
			return url;
		}
		// /owner/repo/tree/branch (no subpath) — download whole branch as zip
		if (parts.length >= 4 && parts[2] === 'tree') {
			const branch = parts[3];
			return `https://github.com/${owner}/${repo}/archive/refs/heads/${branch}.zip`;
		}
		// /owner/repo — default branch via HEAD redirect
		return `https://github.com/${owner}/${repo}/archive/HEAD.zip`;
	} catch {
		/* fall through */
	}
	return url;
}

function normalizeTwitter(url: string): string {
	try {
		const u = new URL(url);
		// Canonical host is x.com: twitter.com, www/mobile variants and the
		// embed proxies (fixupx/fxtwitter) all normalize to it. Extraction
		// uses only the post id, so the host never affects the download —
		// but error messages print this URL, and it should be the real one.
		// Keep only the path (strips ?s=19 and other tracking params).
		return `https://x.com${u.pathname}`;
	} catch {
		/* fall through */
	}
	return url;
}

/**
 * Normalize a detected URL to its canonical form, stripping tracking params
 * and converting variant/mobile URLs to standard ones.
 */
function normalizeUrl(url: string, platform: string): string {
	switch (platform) {
		case 'YouTube':
			return normalizeYouTube(url);
		case 'Instagram':
			return normalizeInstagram(url);
		case 'TikTok':
			return normalizeTikTok(url);
		case 'Facebook':
			return normalizeFacebook(url);
		case 'X':
			return normalizeTwitter(url);
		case 'GitHub':
			return normalizeGitHub(url);
		default:
			return url;
	}
}

// ---------------------------------------------------------------------------
// Detection patterns — broad enough to catch variant/mobile URLs.
// Normalization (above) handles converting them to canonical form.
// ---------------------------------------------------------------------------

/**
 * Platforms with a dedicated extractor. The generic branch of detectMediaUrl
 * derives its label from the hostname, so a URL whose platform is NOT in this
 * set fell through — that is the trigger for HEAD-probing to see whether it
 * is a direct media URL after all (googleusercontent, tiktokcdn, etc.).
 */
const KNOWN_PLATFORMS = new Set([
	'YouTube',
	'Instagram',
	'TikTok',
	'Douyin',
	'X',
	'Facebook',
	'Threads',
	'SoundCloud',
	'Spotify',
	'Pinterest',
	'GitHub',
	'Google Drive',
	'MediaFire',
	'CapCut',
	'SnackVideo',
	'Internet Archive',
	'Sci-Hub',
	'SharePoint',
]);

export function isGenericPlatform(platform: string): boolean {
	return !KNOWN_PLATFORMS.has(platform);
}

/**
 * True when a failed download may be offered the Telegraph button: the link
 * is not a known social/platform post and does not point straight at a file
 * or media item, so it most likely points at a readable web page instead.
 */
export function canOfferTelegraph(url: string, platform: string): boolean {
	return isGenericPlatform(platform) && !getDirectFileMediaType(url);
}

/**
 * Resolve a URL's media type: cheap extension check first, then a HEAD probe
 * only when the URL didn't match any known platform (so we don't burn a
 * round-trip on every YouTube/Instagram link).
 */
export async function resolveDirectMediaType(url: string, platform: string): Promise<DirectMediaType | null> {
	const byExtension = getDirectFileMediaType(url);
	if (byExtension) return byExtension;
	if (isGenericPlatform(platform)) return probeDirectMediaType(url);
	return null;
}

const PLATFORM_PATTERNS: Array<{ platform: string; pattern: RegExp }> = [
	// YouTube: www / m / music subdomains; watch, shorts, live, youtu.be
	{
		platform: 'YouTube',
		pattern: /https?:\/\/(?:(?:www|m)\.)?(?:youtube\.com\/(?:watch|shorts\/|live\/)|youtu\.be\/|music\.youtube\.com\/watch)\S+/i,
	},
	// Instagram: /p/, /reel/, /tv/ (IGTV), /stories/ — www optional
	{
		platform: 'Instagram',
		pattern: /https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel|tv|stories)\/\S+/i,
	},
	// TikTok: www / vm / vt / m subdomains
	{
		platform: 'TikTok',
		pattern: /https?:\/\/(?:(?:www|vm|vt|m)\.)?tiktok\.com\/\S+/i,
	},
	// Douyin (Chinese TikTok, same ByteDance backend). Covers www / m / v (short share)
	// and qishui.douyin.com (Soda Music audio shares).
	{
		platform: 'Douyin',
		pattern: /https?:\/\/(?:(?:www|m|v|qishui)\.)?douyin\.com\/\S+|https?:\/\/(?:www\.)?iesdouyin\.com\/\S+/i,
	},
	// X (twitter.com and the fixupx/fxtwitter embed proxies included)
	{
		platform: 'X',
		pattern: /https?:\/\/(?:(?:www|mobile)\.)?(?:twitter\.com|x\.com|fixupx\.com|fxtwitter\.com)\/\S+\/status\/\S+/i,
	},
	// Facebook: www / m / web subdomains; share/r, share/v, watch, reel, /videos/; fb.watch
	{
		platform: 'Facebook',
		pattern: /https?:\/\/(?:(?:www|m|web)\.)?facebook\.com\/(?:share\/[rv]\/|watch\/?|reel\/|\S+\/videos\/)\S*|https?:\/\/fb\.watch\/\S+/i,
	},
	// Threads: /@user/post/{id} (canonical) or /share/{id} (short redirect link)
	{
		platform: 'Threads',
		pattern: /https?:\/\/(?:www\.)?threads\.(?:net|com)\/(?:@\S+\/post\/\S+|share\/\S+)/i,
	},
	// SoundCloud
	{
		platform: 'SoundCloud',
		pattern: /https?:\/\/(?:www\.)?soundcloud\.com\/\S+\/\S+/i,
	},
	// Spotify
	{
		platform: 'Spotify',
		pattern: /https?:\/\/(?:open\.)?spotify\.com\/track\/\S+/i,
	},
	// Pinterest
	{
		platform: 'Pinterest',
		pattern: /https?:\/\/(?:[a-z]{2}\.)?pinterest\.com\/pin\/\S+|https?:\/\/pin\.it\/\S+/i,
	},
	// MediaFire: file/folder share links — www optional
	{
		platform: 'MediaFire',
		pattern: /https?:\/\/(?:www\.)?mediafire\.com\/\S+/i,
	},
	// CapCut: template shares (www) and short redirect links (vt./s.)
	{
		platform: 'CapCut',
		pattern: /https?:\/\/(?:(?:www|vt|s)\.)?capcut\.com\/\S+/i,
	},
	// SnackVideo: video pages (www) and short redirect links (s.)
	{
		platform: 'SnackVideo',
		pattern: /https?:\/\/(?:(?:www|s)\.)?snackvideo\.com\/\S+/i,
	},
	// Internet Archive: item pages and the download/stream URLs that point at one of its files
	{
		platform: 'Internet Archive',
		pattern: /https?:\/\/(?:www\.)?archive\.org\/(?:details|download|stream|embed)\/\S+/i,
	},
	// Sci-Hub / Sci-Net / DOI: the path of every one of these links is the paper's DOI.
	// doi.org is the link users actually hold for a paper, so it routes here too.
	{
		platform: 'Sci-Hub',
		pattern: /https?:\/\/(?:www\.)?(?:sci-hub\.(?:se|st|ru|ee|al|gd)|sci-net\.xyz|(?:dx\.)?doi\.org)\/\S+/i,
	},
	// Google Drive / Docs: share links (/file/d/, /open?id=, /uc?id=), Workspace editor
	// URLs on docs.google.com, and already-direct drive.usercontent.google.com downloads.
	// Matched as a known platform so we skip the HEAD probe — a share link always answers
	// text/html, so probing only costs a round-trip before the provider runs anyway.
	{
		platform: 'Google Drive',
		pattern: /https?:\/\/(?:drive|docs|drive\.usercontent)\.google\.com\/\S+/i,
	},
	// SharePoint / OneDrive: share links (/:f:/ folder, /:w:/:x:/:p:/:b:/:t:/:s:/ file),
	// 1drv.ms short links, onedrive.live.com share/download URLs, and
	// onedrive.aspx?id= folder view pages. Matched as a known platform for the
	// same reason as Google Drive — a share link always answers text/html.
	{
		platform: 'SharePoint',
		pattern:
			/https?:\/\/(?:[a-z0-9-]+\.)?sharepoint\.com\/:[a-z]:\/\S+|https?:\/\/[a-z0-9-]+\.sharepoint\.com\/\S*onedrive\.aspx\?\S*id=\S+|https?:\/\/1drv\.ms\/[fu]\/\S+|https?:\/\/onedrive\.live\.com\/\S+/i,
	},
	// GitHub: repo root, /tree/branch (zip), or /blob/branch/file (raw file download)
	{
		platform: 'GitHub',
		pattern: /https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+(?:\/(?:tree|blob)\/\S+)?\/?(?=\s|$)/i,
	},
];

/** Generic URL pattern — catches any https:// URL not matched by specific platforms. */
const GENERIC_URL_PATTERN = /https?:\/\/\S+/i;

export type DirectMediaType = 'video' | 'audio' | 'photo' | 'document';

/**
 * Probe a URL's Content-Type via HEAD so we can catch direct-media URLs that
 * carry no file extension in the path — googleusercontent video-downloads,
 * signed CDN links, tiktokcdn video streams. Returns null on any failure so
 * the caller falls through to the normal extraction pipeline.
 *
 * Kept fast (3s cap) and best-effort: many CDNs refuse HEAD, and that is fine —
 * they will just go through the extractor as before.
 */
// Content-Types that are web pages, not downloadable files. Anything else with
// a 2xx HEAD (including application/json, application/javascript, text/plain,
// text/csv, text/markdown, application/zip, application/x-tar, font/*, etc.)
// is treated as a downloadable document — matching the extension-based check,
// which already returns 'document' for any unknown extension.
const PAGE_CONTENT_TYPES = new Set(['text/html', 'application/xhtml+xml', '']);

export async function probeDirectMediaType(url: string): Promise<DirectMediaType | null> {
	try {
		const res = await fetch(url, {
			method: 'HEAD',
			redirect: 'follow',
			signal: AbortSignal.timeout(3_000),
			headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
		});
		if (!res.ok) return null;
		const contentType = (res.headers.get('content-type') || '').toLowerCase().split(';')[0].trim();
		if (contentType.startsWith('video/')) return 'video';
		if (contentType.startsWith('audio/')) return 'audio';
		if (contentType.startsWith('image/')) return 'photo';
		if (PAGE_CONTENT_TYPES.has(contentType)) return null;
		// application/octet-stream is often what CDNs return for signed blobs — accept it
		// as a document only when there is a body worth uploading. Every other non-page
		// Content-Type (json, js, css, csv, pdf, zip, tar, fonts, office docs, …) is a
		// downloadable file for our purposes.
		if (contentType === 'application/octet-stream') {
			const len = Number(res.headers.get('content-length') || 0);
			return len > 0 ? 'document' : null;
		}
		return 'document';
	} catch {
		return null;
	}
}

/** Detects if the URL points directly to a file based on its extension. */
export function getDirectFileMediaType(url: string): 'video' | 'audio' | 'photo' | 'document' | null {
	try {
		const u = new URL(url);

		// Ensure the path actually has a file name with an extension
		const filename = u.pathname.split('/').pop();
		if (!filename || !filename.includes('.')) return null;

		const ext = filename.split('.').pop()?.toLowerCase();
		if (!ext) return null;

		if (['mp4', 'webm', 'mov', 'mkv', 'avi', 'm4v', '3gp'].includes(ext)) return 'video';
		if (['mp3', 'm4a', 'wav', 'ogg', 'flac', 'aac', 'opus', 'wma'].includes(ext)) return 'audio';
		if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'tiff', 'tif', 'heic', 'heif', 'avif', 'ico'].includes(ext)) return 'photo';
		if (['html', 'htm', 'php', 'asp', 'aspx', 'jsp'].includes(ext)) return null; // Not a downloadable media/file
		if (ext.length > 15) return null; // Unlikely to be a valid file extension

		// Default: any other extension (js, json, txt, csv, md, zip, pdf, docx, …) is
		// treated as a downloadable file. Users who paste a direct link to one of
		// these should get the file back, not a "no media found" error.
		return 'document';
	} catch {
		return null;
	}
}

/**
 * Detect the first supported media platform URL in message text.
 * Returns a normalized (canonical) URL alongside the platform name.
 * Falls back to a generic URL match so the AIO endpoint can try any link.
 */
export function detectMediaUrl(text: string): DetectedUrl | null {
	for (const { platform, pattern } of PLATFORM_PATTERNS) {
		const match = text.match(pattern);
		if (match) {
			return { url: normalizeUrl(match[0], platform), platform };
		}
	}
	// Bare DOI with no link around it ("10.1038/nature12373", "doi:10.…") — the
	// canonical way users cite a paper. Turn it into its doi.org link so the whole
	// pipeline (bot, API, MCP) treats it like any other Sci-Hub input.
	const bareDoi = text.match(/\b10\.\d{4,9}\/[^\s"'<>]+/);
	if (bareDoi) {
		const doi = bareDoi[0].replace(/[.,;)]+$/, '');
		return { url: `https://doi.org/${doi}`, platform: 'Sci-Hub' };
	}
	// Generic fallback — let AIO try any URL
	const generic = text.match(GENERIC_URL_PATTERN);
	if (generic) {
		// Derive a readable platform name from the hostname
		try {
			const hostname = new URL(generic[0]).hostname.replace(/^www\./, '');
			const parts = hostname.split('.');
			const name = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
			return { url: generic[0], platform: name.charAt(0).toUpperCase() + name.slice(1) };
		} catch {
			return { url: generic[0], platform: 'Other' };
		}
	}

	// Retry with https:// prepended for protocol-less URLs (e.g. "twitter.com/i/status/123")
	const noProto = text.match(/(?:^|\s)((?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}\/\S+)/);
	if (noProto) {
		return detectMediaUrl(`https://${noProto[1]}`);
	}

	return null;
}
