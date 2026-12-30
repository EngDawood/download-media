import { log } from '../../utils/logger';
import { parseArticle, type ArticleDoc, type Block, type Inline } from './article-doc';

// ─── Telegraph node types ─────────────────────────────────────────────────────

interface TelegraphNode {
	tag: string;
	attrs?: { href?: string; src?: string };
	children?: (string | TelegraphNode)[];
}

type TelegraphContent = (string | TelegraphNode)[];

// ─── ArticleDoc → Telegraph serializer ───────────────────────────────────────

/** Render inline spans as Telegraph child nodes. Unformatted runs stay bare strings. */
function inlineToTelegraph(spans: Inline[]): (string | TelegraphNode)[] {
	return spans.map((span) => {
		let node: string | TelegraphNode = span.text;
		if (span.code) node = { tag: 'code', children: [node] };
		if (span.href) node = { tag: 'a', attrs: { href: span.href }, children: [node] };
		if (span.underline) node = { tag: 'u', children: [node] };
		if (span.strike) node = { tag: 's', children: [node] };
		if (span.italic) node = { tag: 'em', children: [node] };
		if (span.bold) node = { tag: 'strong', children: [node] };
		return node;
	});
}

/**
 * Serialize neutral blocks to Telegraph nodes.
 * Telegraph starts body headings at h3 — h1/h2 are reserved for the page title.
 */
function blocksToTelegraph(blocks: Block[]): TelegraphContent {
	const nodes: TelegraphContent = [];

	for (let i = 0; i < blocks.length; i++) {
		const block = blocks[i];
		switch (block.kind) {
			case 'image':
				nodes.push({ tag: 'figure', children: [{ tag: 'img', attrs: { src: block.src } }] });
				break;
			case 'divider':
				nodes.push({ tag: 'hr' });
				break;
			case 'heading':
				nodes.push({ tag: block.level === 1 ? 'h3' : 'h4', children: inlineToTelegraph(block.inline) });
				break;
			case 'quote':
				nodes.push({ tag: 'blockquote', children: inlineToTelegraph(block.inline) });
				break;
			case 'code':
				nodes.push({ tag: 'pre', children: [{ tag: 'code', children: [block.text] }] });
				break;
			case 'table':
				// Telegraph has no table tag: one paragraph per row, cells joined,
				// header row bold, inline links preserved.
				block.rows.forEach((row, rowIndex) => {
					const children: (string | TelegraphNode)[] = [];
					row.forEach((cell, cellIndex) => {
						if (cellIndex > 0) children.push(' · ');
						const spans = rowIndex === 0 ? cell.map((span) => ({ ...span, bold: true })) : cell;
						children.push(...inlineToTelegraph(spans));
					});
					nodes.push({ tag: 'p', children });
				});
				break;
			case 'listItem': {
				// Group consecutive items of the same kind into one ul/ol.
				const ordered = block.ordered;
				const items: TelegraphNode[] = [];
				while (i < blocks.length) {
					const next = blocks[i];
					if (next.kind !== 'listItem' || next.ordered !== ordered) break;
					items.push({ tag: 'li', children: inlineToTelegraph(next.inline) });
					i++;
				}
				i--;
				nodes.push({ tag: ordered ? 'ol' : 'ul', children: items });
				break;
			}
			case 'paragraph':
				nodes.push({ tag: 'p', children: inlineToTelegraph(block.inline) });
				break;
		}
	}

	return nodes;
}

// ─── Telegraph API ────────────────────────────────────────────────────────────

/**
 * Convert a single FxTwitter tweet object into Telegraph content nodes.
 * Used when building a thread page — one section per tweet.
 */
function tweetToTelegraphNodes(tweet: any, index: number): TelegraphContent {
	const nodes: TelegraphContent = [];

	// Section divider after first tweet
	if (index > 0) {
		nodes.push({ tag: 'hr' });
	}

	// Tweet text
	const text = tweet.text?.trim();
	if (text) {
		nodes.push({ tag: 'p', children: [text] });
	}

	// Media — photos and videos
	const mediaItems: any[] = tweet.media?.all ?? [];
	for (const m of mediaItems) {
		if (m.type === 'photo' && m.url) {
			nodes.push({ tag: 'figure', children: [{ tag: 'img', attrs: { src: m.url } }] });
		} else if ((m.type === 'video' || m.type === 'gif') && m.thumbnail_url) {
			// Videos can't be embedded in Telegraph — show thumbnail with link
			nodes.push({
				tag: 'figure',
				children: [
					{ tag: 'img', attrs: { src: m.thumbnail_url } },
					{ tag: 'figcaption', children: ['🎬 Video (tap to open on X)'] },
				],
			});
		}
	}

	// Link back to this specific tweet
	nodes.push({
		tag: 'p',
		children: [{ tag: 'a', attrs: { href: tweet.url }, children: ['🔗 View tweet'] }],
	});

	return nodes;
}

/** One Telegraph createPage call. Returns the page URL, or null on any failure. */
async function createTelegraphPage(
	title: string,
	authorName: string,
	authorUrl: string,
	content: TelegraphContent,
	accessToken: string,
): Promise<string | null> {
	const res = await fetch('https://api.telegra.ph/createPage', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			access_token: accessToken,
			title: title.slice(0, 256), // Telegraph title max 256 chars
			author_name: authorName.slice(0, 128),
			author_url: authorUrl,
			content: JSON.stringify(content),
			return_content: false,
		}),
		signal: AbortSignal.timeout(10_000),
	});
	if (!res.ok) {
		log('warn', 'telegraph', 'createPage HTTP error', { status: res.status });
		return null;
	}
	const data: any = await res.json();
	if (!data.ok) {
		log('warn', 'telegraph', 'createPage API error', { error: data.error });
		return null;
	}
	return data.result?.url ?? null;
}

/**
 * Publish a thread (array of FxTwitter tweet objects, oldest first) to Telegraph.
 * Returns the Telegraph page URL, or null on failure.
 */
export async function publishThreadToTelegraph(tweets: any[], accessToken: string): Promise<string | null> {
	if (tweets.length === 0) return null;
	try {
		const first = tweets[0];
		const author = first.author;

		// Title: first tweet's text (truncated) or fallback
		const rawTitle = first.text?.trim() || `Thread by @${author?.screen_name}`;
		const title = rawTitle.length > 100 ? rawTitle.slice(0, 97) + '…' : rawTitle;

		// Build content
		const content: TelegraphContent = [
			// Author header
			{
				tag: 'p',
				children: [
					'🧵 Thread by ',
					{ tag: 'a', attrs: { href: `https://x.com/${author?.screen_name}` }, children: [`@${author?.screen_name}`] },
					` — ${tweets.length} tweet${tweets.length > 1 ? 's' : ''}`,
				],
			},
		];

		for (let i = 0; i < tweets.length; i++) {
			content.push(...tweetToTelegraphNodes(tweets[i], i));
		}

		return await createTelegraphPage(title, author?.name ?? 'Unknown', first.url, content, accessToken);
	} catch (e) {
		log('warn', 'telegraph', 'publishThreadToTelegraph failed', { error: (e as Error).message });
		return null;
	}
}

/**
 * Create a Telegraph page from a FxTwitter article.
 * Returns the Telegraph page URL, or null on failure.
 */
export async function publishArticleToTelegraph(
	article: any,
	author: { name: string; screenName: string },
	tweetUrl: string,
	accessToken: string,
): Promise<string | null> {
	try {
		const doc = parseArticle(article);
		const title = doc.title || 'Twitter Article';

		// Build content: cover image first, then body blocks
		const content: TelegraphContent = [];

		if (doc.cover) {
			content.push({ tag: 'figure', children: [{ tag: 'img', attrs: { src: doc.cover } }] });
		}

		// Author attribution line linking back to original tweet
		content.push({
			tag: 'p',
			children: [{ tag: 'a', attrs: { href: tweetUrl }, children: [`@${author.screenName} on X`] }],
		});

		content.push(...blocksToTelegraph(doc.blocks));

		return await createTelegraphPage(title, author.name, tweetUrl, content, accessToken);
	} catch (e) {
		log('warn', 'telegraph', 'publishArticleToTelegraph failed', { error: (e as Error).message });
		return null;
	}
}

/**
 * Create a Telegraph page from a generic web page document (see web-page.ts).
 * Cover first, then a source-attribution line, then the extracted blocks.
 * Returns the Telegraph page URL, or null on failure.
 */
export async function publishWebPageToTelegraph(doc: ArticleDoc, sourceUrl: string, accessToken: string): Promise<string | null> {
	try {
		const hostname = new URL(sourceUrl).hostname.replace(/^www\./, '');
		const content: TelegraphContent = [];
		if (doc.cover) {
			content.push({ tag: 'figure', children: [{ tag: 'img', attrs: { src: doc.cover } }] });
		}
		content.push({
			tag: 'p',
			children: [
				'🔗 Source: ',
				{ tag: 'a', attrs: { href: sourceUrl }, children: [hostname] },
				...(doc.author ? [` — ${doc.author}`] : []),
			],
		});
		content.push(...blocksToTelegraph(doc.blocks));
		return await createTelegraphPage(doc.title || hostname, doc.author || hostname, sourceUrl, content, accessToken);
	} catch (e) {
		log('warn', 'telegraph', 'publishWebPageToTelegraph failed', { error: (e as Error).message });
		return null;
	}
}
