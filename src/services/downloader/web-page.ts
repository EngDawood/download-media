import { log } from '../../utils/logger';
import type { ArticleDoc, Block, Inline } from './article-doc';
import { BROWSER_UA, metaContent } from './media-helpers';
import { publishWebPageToTelegraph } from './telegraph-publisher';

/**
 * Generic web page → Telegraph, offered as a button after a failed download.
 *
 * A link that is neither a social post nor a file/media URL usually points at
 * an article or blog page. There is no media to download from it, but the
 * readable body can be republished as a Telegraph page (the same rendering
 * X Articles get), which Telegram previews as Instant View.
 *
 * Extraction is deliberately dependency-free: the repo bans cheerio, and a
 * full Readability port needs a DOM the Worker does not have. Semantic
 * scoping (<article>/<main>), chrome stripping (nav/header/footer/aside…)
 * and block tokenizing cover the article-shaped pages this is offered for.
 * Pages that do not yield enough text (JS shells, login walls, app UIs)
 * return null and the user keeps the original download error.
 */

const FETCH_TIMEOUT_MS = 12_000;
const MAX_HTML_CHARS = 4_000_000;
/** Telegraph caps the content JSON at 64KB; stay well under it. */
const MAX_CONTENT_CHARS = 48_000;
const MAX_BLOCKS = 300;
const MIN_TEXT_CHARS = 200;

export interface WebPageResult {
	telegraphUrl: string;
	title: string;
	cover?: string;
	previewText?: string;
	doc: ArticleDoc;
}

export type WebPageFailure = 'no_content' | 'fetch_failed' | 'publish_failed';

// ─── HTML helpers ─────────────────────────────────────────────────────────────

const NAMED_ENTITIES: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	hellip: '…',
	mdash: '—',
	ndash: '–',
	lsquo: '‘',
	rsquo: '’',
	ldquo: '“',
	rdquo: '”',
	copy: '©',
	reg: '®',
	trade: '™',
	laquo: '«',
	raquo: '»',
};

export function decodeHtmlEntities(text: string): string {
	return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (whole, body: string) => {
		if (body.startsWith('#')) {
			const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
			return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
		}
		return NAMED_ENTITIES[body.toLowerCase()] ?? whole;
	});
}

const collapseWs = (s: string) => s.replace(/\s+/g, ' ');

function attrValue(attrs: string, name: string): string | undefined {
	const match = attrs.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
	return match ? decodeHtmlEntities(match[1] ?? match[2] ?? match[3] ?? '') : undefined;
}

/** Resolve a possibly-relative URL against the page; only http(s) survives. */
function absoluteUrl(raw: string | undefined, base: string): string | undefined {
	if (!raw) return undefined;
	try {
		const url = new URL(decodeHtmlEntities(raw.trim()), base);
		return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : undefined;
	} catch {
		return undefined;
	}
}

/** Best image URL out of an <img> tag's attributes, skipping trackers and placeholders. */
function imageUrl(attrs: string, base: string): string | undefined {
	const width = Number(attrValue(attrs, 'width'));
	const height = Number(attrValue(attrs, 'height'));
	if ((width > 0 && width <= 2) || (height > 0 && height <= 2)) return undefined;
	const srcset = attrValue(attrs, 'srcset') ?? attrValue(attrs, 'data-srcset');
	const fromSrcset = srcset?.split(',').pop()?.trim().split(/\s+/)[0];
	const raw = attrValue(attrs, 'src') ?? attrValue(attrs, 'data-src') ?? attrValue(attrs, 'data-lazy-src') ?? fromSrcset;
	if (!raw || raw.startsWith('data:')) return undefined;
	if (/\.svg(\?|$)/i.test(raw)) return undefined;
	return absoluteUrl(raw, base);
}

// ─── Inline parsing ───────────────────────────────────────────────────────────

/**
 * Turn a block's inner HTML into formatted spans. Only the formatting
 * Telegraph understands is kept: links, bold, italic. Everything else is
 * flattened to its text.
 */
function parseInline(html: string, base: string): Inline[] {
	const spans: Inline[] = [];
	let bold = 0;
	let italic = 0;
	let code = 0;
	let underline = 0;
	let strike = 0;
	const hrefs: (string | undefined)[] = [];

	const pushText = (raw: string) => {
		const text = collapseWs(decodeHtmlEntities(raw));
		if (!text) return;
		const span: Inline = { text };
		if (bold > 0) span.bold = true;
		if (italic > 0) span.italic = true;
		if (code > 0) span.code = true;
		if (underline > 0) span.underline = true;
		if (strike > 0) span.strike = true;
		const href = hrefs[hrefs.length - 1];
		if (href) span.href = href;
		const last = spans[spans.length - 1];
		if (
			last &&
			last.bold === span.bold &&
			last.italic === span.italic &&
			last.code === span.code &&
			last.underline === span.underline &&
			last.strike === span.strike &&
			last.href === span.href
		) {
			last.text += text;
		} else {
			spans.push(span);
		}
	};

	const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|([^<]+)/g;
	let match: RegExpExecArray | null;
	while ((match = tokenRe.exec(html)) !== null) {
		if (match[4] !== undefined) {
			pushText(match[4]);
			continue;
		}
		const closing = match[1] === '/';
		const tag = match[2].toLowerCase();
		if (tag === 'br' && !closing) pushText(' ');
		else if (tag === 'strong' || tag === 'b') bold = Math.max(0, bold + (closing ? -1 : 1));
		else if (tag === 'em' || tag === 'i') italic = Math.max(0, italic + (closing ? -1 : 1));
		else if (tag === 'code' || tag === 'kbd' || tag === 'samp') code = Math.max(0, code + (closing ? -1 : 1));
		else if (tag === 'u' || tag === 'ins') underline = Math.max(0, underline + (closing ? -1 : 1));
		else if (tag === 's' || tag === 'del' || tag === 'strike') strike = Math.max(0, strike + (closing ? -1 : 1));
		else if (tag === 'a') {
			if (closing) hrefs.pop();
			else hrefs.push(absoluteUrl(attrValue(match[3], 'href'), base));
		}
	}
	// Trim the block's outer whitespace without eating inner spacing.
	if (spans.length) {
		spans[0].text = spans[0].text.replace(/^\s+/, '');
		spans[spans.length - 1].text = spans[spans.length - 1].text.replace(/\s+$/, '');
	}
	return spans.filter((s) => s.text);
}

const inlineText = (spans: Inline[]) => spans.map((s) => s.text).join('');

// ─── Block extraction ─────────────────────────────────────────────────────────

const CHROME_TAGS = 'script|style|noscript|svg|iframe|form|button|select|textarea|nav|header|footer|aside|template';

function stripChrome(html: string): string {
	return html
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(new RegExp(`<(${CHROME_TAGS})\\b[^>]*>[\\s\\S]*?</\\1\\s*>`, 'gi'), '')
		.replace(new RegExp(`<(${CHROME_TAGS})\\b[^>]*/>`, 'gi'), '');
}

/** The readable scope: the longest <article>, else <main>, else <body>, else everything. */
function contentScope(html: string): string {
	for (const tag of ['article', 'main', 'body']) {
		const matches = [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}\\s*>`, 'gi'))];
		if (matches.length) {
			return matches.map((m) => m[1]).sort((a, b) => b.length - a.length)[0];
		}
	}
	return html;
}

const BOILERPLATE =
	/^(share|tweet|pin it|advertisement|sponsored|subscribe|sign up|log in|read more|related (posts|articles)|you may also like|leave a (reply|comment)|comments? \(\d+\))/i;

function extractBlocks(scope: string, base: string, title: string | undefined): Block[] {
	const blocks: Block[] = [];
	const seenText = new Set<string>();
	const seenImages = new Set<string>();
	let totalChars = 0;
	let listIndex = 0;

	const pushTextBlock = (block: Block) => {
		if (block.kind === 'image' || block.kind === 'divider' || block.kind === 'code' || block.kind === 'table') return;
		const text = inlineText(block.inline).trim();
		if (!text || BOILERPLATE.test(text)) return;
		if (block.kind === 'heading' && title && text.toLowerCase() === title.toLowerCase()) return;
		// Nav remnants: a short block that is nothing but links.
		if (text.length < 80 && block.inline.every((s) => s.href)) return;
		const key = text.toLowerCase();
		if (seenText.has(key)) return;
		seenText.add(key);
		totalChars += text.length;
		blocks.push(block);
	};

	const pushImage = (src: string | undefined) => {
		if (!src || seenImages.has(src)) return;
		seenImages.add(src);
		blocks.push({ kind: 'image', src });
	};

	// Block elements in document order; standalone <img>/<hr> and list
	// containers ride along (containers only to know ordered vs unordered).
	const listStack: boolean[] = [];
	const blockRe =
		/<(h1|h2|h3|h4|h5|h6|p|li|blockquote|pre|figure|table|dt|dd)\b([^>]*)>([\s\S]*?)<\/\1\s*>|<(img|hr)\b([^>]*?)\/?>|<(\/?)(ol|ul)\b[^>]*>/gi;
	let match: RegExpExecArray | null;
	while ((match = blockRe.exec(scope)) !== null && blocks.length < MAX_BLOCKS && totalChars < MAX_CONTENT_CHARS) {
		if (match[7]) {
			if (match[6] === '/') listStack.pop();
			else listStack.push(match[7].toLowerCase() === 'ol');
			continue;
		}
		if (match[4]) {
			if (match[4].toLowerCase() === 'hr') blocks.push({ kind: 'divider' });
			else pushImage(imageUrl(match[5], base));
			listIndex = 0;
			continue;
		}
		const tag = match[1].toLowerCase();
		const inner = match[3];

		if (tag === 'figure') {
			const img = inner.match(/<img\b([^>]*?)\/?>/i);
			pushImage(img ? imageUrl(img[1], base) : undefined);
			const caption = inner.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption\s*>/i);
			if (caption) {
				const inline = parseInline(caption[1], base).map((s) => ({ ...s, italic: true }));
				pushTextBlock({ kind: 'paragraph', inline });
			}
			listIndex = 0;
			continue;
		}

		if (tag === 'table') {
			const rows = [...inner.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)]
				.slice(0, 50)
				.map((row) =>
					[...row[1].matchAll(/<(?:th|td)\b[^>]*>([\s\S]*?)<\/(?:th|td)\s*>/gi)]
						.slice(0, 8)
						.map((cell) => parseInline(cell[1].replace(/<img\b[^>]*?\/?>/gi, ' '), base)),
				)
				.filter((row) => row.some((cell) => inlineText(cell).trim()));
			if (rows.length) {
				totalChars += rows.flat(2).reduce((sum, span) => sum + span.text.length, 0);
				blocks.push({ kind: 'table', rows });
			}
			listIndex = 0;
			continue;
		}

		if (tag === 'pre') {
			const text = decodeHtmlEntities(inner.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''))
				.replace(/\n{3,}/g, '\n\n')
				.trim();
			if (text) {
				totalChars += text.length;
				blocks.push({ kind: 'code', text: text.slice(0, 8000) });
			}
			listIndex = 0;
			continue;
		}

		// Images nested in a text block become their own block after it.
		const nestedImages = [...inner.matchAll(/<img\b([^>]*?)\/?>/gi)].map((m) => imageUrl(m[1], base));
		const inline = parseInline(inner.replace(/<img\b[^>]*?\/?>/gi, ' '), base);

		if (tag === 'li' || tag === 'dd') {
			listIndex++;
			pushTextBlock({ kind: 'listItem', ordered: listStack[listStack.length - 1] ?? false, index: listIndex, inline });
		} else {
			listIndex = 0;
			if (tag.startsWith('h') || tag === 'dt') {
				pushTextBlock({
					kind: 'heading',
					level: tag === 'h1' || tag === 'h2' || tag === 'dt' ? 1 : 2,
					inline: tag === 'dt' ? inline.map((s) => ({ ...s, bold: true })) : inline,
				});
			} else if (tag === 'blockquote') {
				pushTextBlock({ kind: 'quote', inline });
			} else {
				pushTextBlock({ kind: 'paragraph', inline });
			}
		}
		for (const src of nestedImages) pushImage(src);
	}

	// A divider only makes sense between content.
	while (blocks[0]?.kind === 'divider') blocks.shift();
	while (blocks[blocks.length - 1]?.kind === 'divider') blocks.pop();
	return blocks;
}

// ─── Page parsing ─────────────────────────────────────────────────────────────

/**
 * Parse a fetched HTML page into the neutral article document.
 * Returns null when the page carries too little readable text to be worth
 * a Telegraph page (JS shell, login wall, app UI, error page).
 */
export function parseWebPageHtml(html: string, pageUrl: string): ArticleDoc | null {
	const meta = (property: string) => {
		const raw = metaContent(html, property);
		return raw ? collapseWs(decodeHtmlEntities(raw)).trim() : undefined;
	};
	const titleTag = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1];
	const title =
		meta('og:title') ??
		meta('twitter:title') ??
		(titleTag ? collapseWs(decodeHtmlEntities(titleTag.replace(/<[^>]+>/g, ''))).trim() : undefined) ??
		new URL(pageUrl).hostname;
	const cover = absoluteUrl(meta('og:image') ?? meta('twitter:image'), pageUrl);
	const author = meta('author') ?? meta('article:author');
	const previewText = meta('og:description') ?? meta('description');

	const scope = stripChrome(contentScope(html));
	const blocks = extractBlocks(scope, pageUrl, title);
	const textChars = blocks.reduce((sum, b) => {
		if (b.kind === 'image' || b.kind === 'divider') return sum;
		if (b.kind === 'code') return sum + b.text.length;
		if (b.kind === 'table') return sum + b.rows.flat(2).reduce((n, span) => n + span.text.length, 0);
		return sum + inlineText(b.inline).length;
	}, 0);
	if (textChars < MIN_TEXT_CHARS) return null;

	return { title, cover, author, previewText, blocks };
}

// ─── Fetch + publish ──────────────────────────────────────────────────────────

/** True for hosts a public page fetch must never target (SSRF guard). */
function isPrivateHost(hostname: string): boolean {
	const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
	if (host === 'localhost' || host.endsWith('.local') || host === '::1') return true;
	const v4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
	if (!v4) return false;
	const [a, b] = [Number(v4[1]), Number(v4[2])];
	return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

function fetchableUrl(raw: string): URL | null {
	try {
		const url = new URL(raw);
		if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
		if (url.username || url.password) return null;
		if (isPrivateHost(url.hostname)) return null;
		return url;
	} catch {
		return null;
	}
}

/**
 * Fetch a generic web page, extract its readable body and publish it to
 * Telegraph. Never throws: the failure reason says which stage gave up so
 * the bot can word the reply honestly.
 */
export async function createTelegraphFromUrl(
	rawUrl: string,
	accessToken: string,
): Promise<{ ok: true; result: WebPageResult } | { ok: false; reason: WebPageFailure }> {
	const url = fetchableUrl(rawUrl);
	if (!url) return { ok: false, reason: 'fetch_failed' };

	let doc: ArticleDoc | null;
	try {
		const res = await fetch(url.toString(), {
			headers: {
				'User-Agent': BROWSER_UA,
				Accept: 'text/html,application/xhtml+xml',
				'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
			},
			signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
		});
		if (!res.ok) return { ok: false, reason: 'fetch_failed' };
		// A redirect must not smuggle the fetch somewhere private, and only
		// HTML pages become Telegraph pages — files keep their own paths.
		const finalUrl = fetchableUrl(res.url || url.toString());
		if (!finalUrl) return { ok: false, reason: 'fetch_failed' };
		const contentType = res.headers.get('content-type') ?? '';
		if (!/text\/html|application\/xhtml\+xml/i.test(contentType)) return { ok: false, reason: 'no_content' };
		const declaredLength = Number(res.headers.get('content-length') || 0);
		if (declaredLength > MAX_HTML_CHARS) return { ok: false, reason: 'fetch_failed' };

		const html = (await res.text()).slice(0, MAX_HTML_CHARS);
		doc = parseWebPageHtml(html, finalUrl.toString());
		if (!doc) return { ok: false, reason: 'no_content' };

		const telegraphUrl = await publishWebPageToTelegraph(doc, finalUrl.toString(), accessToken);
		if (!telegraphUrl) return { ok: false, reason: 'publish_failed' };
		return {
			ok: true,
			result: { telegraphUrl, title: doc.title ?? finalUrl.hostname, cover: doc.cover, previewText: doc.previewText, doc },
		};
	} catch (e) {
		log('warn', 'downloader:web-page', 'telegraph-from-url failed', { error: (e as Error).message });
		return { ok: false, reason: 'fetch_failed' };
	}
}
