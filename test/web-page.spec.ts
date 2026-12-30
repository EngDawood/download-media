import { describe, it, expect, vi, afterEach } from 'vitest';
import { parseWebPageHtml, createTelegraphFromUrl } from '../src/services/downloader/web-page';
import { canOfferTelegraph } from '../src/utils/url-detector';

const PAGE_URL = 'https://blog.example.com/posts/hello-world';

const ARTICLE_HTML = `<!doctype html>
<html><head>
<title>Hello World | Example Blog</title>
<meta property="og:title" content="Hello World &amp; Friends">
<meta property="og:image" content="/images/cover.jpg">
<meta property="og:description" content="A post about saying hello.">
<meta name="author" content="Jane Doe">
</head><body>
<header><nav><a href="/">Home</a> <a href="/about">About</a></nav></header>
<article>
<h1>Hello World &amp; Friends</h1>
<p>First paragraph with <strong>bold</strong>, <em>italic</em> and a <a href="/other">relative link</a>.
It keeps going long enough to count as real article text for the extractor.</p>
<h2>A Section</h2>
<p>Second paragraph. ${'More article words to pass the minimum length. '.repeat(4)}</p>
<figure><img src="images/diagram.png" alt="Diagram"><figcaption>The diagram</figcaption></figure>
<ul><li>First item</li><li>Second item</li></ul>
<blockquote><p>A quoted line worth keeping in the page.</p></blockquote>
<p><img src="https://cdn.example.com/photo.jpg"></p>
<script>track()</script>
</article>
<footer><p>Copyright nobody, all rights reserved, footer boilerplate text.</p></footer>
</body></html>`;

describe('parseWebPageHtml()', () => {
	it('extracts title, cover, author and article blocks, dropping chrome', () => {
		const doc = parseWebPageHtml(ARTICLE_HTML, PAGE_URL);
		expect(doc).not.toBeNull();
		expect(doc!.title).toBe('Hello World & Friends');
		expect(doc!.cover).toBe('https://blog.example.com/images/cover.jpg');
		expect(doc!.author).toBe('Jane Doe');

		const kinds = doc!.blocks.map((b) => b.kind);
		expect(kinds).toContain('heading');
		expect(kinds).toContain('listItem');
		expect(kinds).toContain('quote');
		expect(kinds.filter((k) => k === 'image')).toHaveLength(2);

		const allText = doc!.blocks
			.map((b) => (b.kind === 'image' || b.kind === 'divider' ? '' : b.inline.map((s) => s.text).join('')))
			.join('\n');
		expect(allText).toContain('First paragraph');
		expect(allText).not.toContain('footer boilerplate');
		expect(allText).not.toContain('track()');
		// The h1 duplicates the og:title, so it is not repeated as a block.
		expect(allText.match(/Hello World & Friends/g)).toBeNull();

		const first = doc!.blocks.find((b) => b.kind === 'paragraph');
		const link = first?.kind === 'paragraph' ? first.inline.find((s) => s.href) : undefined;
		expect(link?.href).toBe('https://blog.example.com/other');
		const image = doc!.blocks.find((b) => b.kind === 'image');
		expect(image?.kind === 'image' ? image.src : '').toBe('https://blog.example.com/posts/images/diagram.png');
	});

	it('returns null for a JS shell with no readable text', () => {
		const shell = '<html><head><title>App</title></head><body><div id="root"></div><script src="/app.js"></script></body></html>';
		expect(parseWebPageHtml(shell, 'https://app.example.com/')).toBeNull();
	});
});

describe('canOfferTelegraph()', () => {
	it('offers only generic, non-file URLs', () => {
		expect(canOfferTelegraph('https://blog.example.com/post', 'Blog')).toBe(true);
		expect(canOfferTelegraph('https://example.com/page.html', 'Example')).toBe(true);
		expect(canOfferTelegraph('https://x.com/u/status/123', 'Twitter')).toBe(false);
		expect(canOfferTelegraph('https://www.youtube.com/watch?v=abc', 'YouTube')).toBe(false);
		expect(canOfferTelegraph('https://example.com/files/report.pdf', 'Example')).toBe(false);
		expect(canOfferTelegraph('https://example.com/clip.mp4', 'Example')).toBe(false);
	});
});

describe('createTelegraphFromUrl()', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('fetches the page and publishes it to Telegraph with attribution', async () => {
		const calls: string[] = [];
		let telegraphBody: any;
		vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
			calls.push(input);
			if (input.includes('api.telegra.ph')) {
				telegraphBody = JSON.parse(String(init?.body));
				return Response.json({ ok: true, result: { url: 'https://telegra.ph/Hello-World-12-29' } });
			}
			return new Response(ARTICLE_HTML, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
		});

		const outcome = await createTelegraphFromUrl(PAGE_URL, 'token');
		expect(outcome.ok).toBe(true);
		if (outcome.ok) {
			expect(outcome.result.telegraphUrl).toBe('https://telegra.ph/Hello-World-12-29');
			expect(outcome.result.title).toBe('Hello World & Friends');
		}
		expect(telegraphBody.title).toBe('Hello World & Friends');
		expect(telegraphBody.author_url).toBe(PAGE_URL);
		const content = JSON.parse(telegraphBody.content);
		expect(JSON.stringify(content)).toContain('blog.example.com');
		expect(calls).toHaveLength(2);
	});

	it('refuses non-HTML and private hosts without publishing', async () => {
		vi.stubGlobal('fetch', async () => new Response('%PDF-1.7', { status: 200, headers: { 'content-type': 'application/pdf' } }));
		expect(await createTelegraphFromUrl('https://example.com/report', 'token')).toEqual({ ok: false, reason: 'no_content' });
		expect(await createTelegraphFromUrl('http://127.0.0.1/admin', 'token')).toEqual({ ok: false, reason: 'fetch_failed' });
		expect(await createTelegraphFromUrl('http://192.168.1.1/', 'token')).toEqual({ ok: false, reason: 'fetch_failed' });
	});
});

describe('formatting preservation', () => {
	it('keeps tables, code blocks, ordered lists and inline formatting', () => {
		const html = `<html><head><title>Docs</title></head><body><article>
		<p>Intro with <code>npm run dev</code>, <u>underlined</u> and <s>struck</s> text, plus enough
		extra words in this paragraph to pass the minimum readable length for extraction.</p>
		<ol><li>First step</li><li>Second step</li></ol>
		<pre><code>const x = 1;\nconsole.log(x);</code></pre>
		<table><tr><th>Name</th><th>Link</th></tr>
		<tr><td>Alpha</td><td><a href="/alpha">open</a></td></tr>
		<tr><td>Beta</td><td><a href="https://example.org/beta">open</a></td></tr></table>
		<p>${'Closing words to make the page clearly article-shaped. '.repeat(3)}</p>
		</article></body></html>`;
		const doc = parseWebPageHtml(html, 'https://docs.example.com/guide');
		expect(doc).not.toBeNull();
		const kinds = doc!.blocks.map((b) => b.kind);
		expect(kinds).toContain('code');
		expect(kinds).toContain('table');
		const items = doc!.blocks.filter((b) => b.kind === 'listItem');
		expect(items).toHaveLength(2);
		expect(items.every((b) => b.kind === 'listItem' && b.ordered)).toBe(true);
		const code = doc!.blocks.find((b) => b.kind === 'code');
		expect(code?.kind === 'code' ? code.text : '').toContain('console.log(x);');
		const table = doc!.blocks.find((b) => b.kind === 'table');
		expect(table?.kind === 'table' ? table.rows.length : 0).toBe(3);
		const cellLink =
			table?.kind === 'table' ? table.rows[1][1].find((s) => s.href) : undefined;
		expect(cellLink?.href).toBe('https://docs.example.com/alpha');
		const first = doc!.blocks.find((b) => b.kind === 'paragraph');
		const spans = first?.kind === 'paragraph' ? first.inline : [];
		expect(spans.some((s) => s.code)).toBe(true);
		expect(spans.some((s) => s.underline)).toBe(true);
		expect(spans.some((s) => s.strike)).toBe(true);
	});
});
