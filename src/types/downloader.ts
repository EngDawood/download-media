/**
 * Shared types for the media downloader.
 * Consumed by media-downloader.ts and the Telegram bot handlers.
 */

import type { FailureKind } from '../services/downloader/failure';

/**
 * What the caller wants back. The numeric literals are explicit video heights
 * ('1080' = 1080p) produced by the quality picker: a rung stores its height as
 * its mode, and tapping it re-runs the extractor for exactly that rendition.
 * Only providers that can honour a height (YouTube via cobalt) act on them;
 * everyone else treats them like 'auto'.
 */
export type DownloaderMode = 'auto' | 'audio' | 'hd' | 'sd' | '2160' | '1440' | '1080' | '720' | '480' | '360' | '240' | '144';

/**
 * One alternate rendition of the same video, for platforms that hand us the whole
 * ladder in the response we already make (X/Twitter). Lets the sender step down to a
 * smaller file when the best one is over Telegram's limit, and lets the user pick a
 * different one afterwards. Providers emit these best-first.
 */
export interface MediaVariant {
	/** Shown on picker buttons and in the done message, e.g. '1080p'. */
	label: string;
	url: string;
	height: number;
	/** Byte size — absent until a preflight HEAD measures it. */
	filesize?: number;
}

export interface MediaItem {
	type: 'video' | 'photo' | 'audio' | 'document';
	url: string;
	buffer?: Uint8Array; // in-memory binary data (overrides url for upload)
	filename?: string; // filename for buffer-based items
	quality?: string;
	filesize?: number;
	/** Alternate renditions of `url`, best-first. Only set when the provider found more than one. */
	variants?: MediaVariant[];
}

/** One downloadable file from a multi-file item (archive.org volumes/formats). */
export interface FileOption {
	/** Format group shown first in the picker, e.g. 'PDF', 'EPUB', 'FULL TEXT', 'JSON'. */
	format: string;
	/** 'main' formats show immediately; 'other' ones sit behind an Other Files button. */
	group?: 'main' | 'other';
	/** Button label inside the format, e.g. '1 · 33.4 MB'. */
	label: string;
	url: string;
	filename: string;
	filesize?: number;
}

export interface DownloaderResult {
	status: 'success' | 'error' | 'picker';
	media?: MediaItem[];
	caption?: string;
	/** Raw (unformatted) title of the content — used to name audio files sent to Telegram. */
	title?: string;
	thumbnail?: string;
	/**
	 * HTML message the bot sends on its own, right after the media — used by X threads to
	 * put the Telegraph link in a separate message instead of crowding the media caption.
	 * Ignored by the MCP route, which gets the whole body in `fullText`.
	 */
	followUp?: string;
	/**
	 * Full body of long-form content (X Articles, threads) as Markdown.
	 * The Telegram bot ignores this — it cannot fit in a caption and uses the Telegraph
	 * link instead. Surfaced only by the MCP route, where clients can take the whole text.
	 */
	fullText?: string;
	/**
	 * Same body as `fullText`, rendered as an HTML fragment (no `<html>`/`<body>` wrapper).
	 * Set for X Articles only — threads have no HTML renderer. Text is escaped and
	 * non-http(s) links are stripped, so it is safe to embed.
	 */
	fullHtml?: string;
	mp3Url?: string;
	/** Set when the link is a broadcast that is still on air: extractors can only hand back a few-second chunk of it. */
	liveStream?: boolean;
	/**
	 * Renditions that exist but are not in hand. Unlike `variants`, which carries URLs the
	 * provider already extracted, each of these costs another extractor call to resolve, so
	 * they are offered as buttons after the send and fetched only if the user taps one.
	 *
	 * Facebook needs this: fdown exposes a video's other renditions only as raw DASH streams
	 * with no audio track, so the sole way to get a second playable rendition is to ask the
	 * extractor again in a different mode.
	 */
	altQualities?: Array<{ label: string; mode: DownloaderMode }>;
	/**
	 * A second rendering of the same document, offered as a button after the file is sent.
	 * Google Docs and Slides export to their editable Office format by default; this carries
	 * the PDF for people who wanted a flat, universally-viewable copy instead.
	 */
	altFormat?: { label: string; url: string; filename: string };
	/**
	 * Every downloadable file worth offering from a multi-file item
	 * (archive.org: each volume as PDF/EPUB/FULL TEXT/JSON). The bot shows
	 * these as a format → file picker after sending the main file; API/MCP
	 * clients get the list inline.
	 */
	fileOptions?: FileOption[];
	/**
	 * The source flagged this post as sensitive (adult or graphic media). Set by X only, from
	 * FxTwitter's `possibly_sensitive`; the btch fallbacks carry no such flag, so it stays unset there.
	 * The Telegram bot refuses these for guests.
	 */
	sensitive?: boolean;
	error?: string;
	/** True when the error is transient (e.g. backend still extracting) and retrying is likely to succeed. */
	retryable?: boolean;
	/**
	 * Why the download failed. Set on every `status: 'error'` result so callers can decide
	 * whether retrying can possibly help, instead of guessing from the message text.
	 */
	failureKind?: FailureKind;
}
