import { describe, it, expect, vi, afterEach } from 'vitest';
import { collectFileOptions, InternetArchiveProvider } from '../src/services/downloader/platforms/internet-archive';

const volumeFiles = (n: number) => [
	{ name: `book ${n}.pdf`, format: 'Image Container PDF', size: String(30_000_000 + n) },
	{ name: `book ${n}_text.pdf`, format: 'Additional Text PDF', size: '25000000' },
	{ name: `book ${n}.epub`, format: 'EPUB', size: '2600000' },
	{ name: `book ${n}_lcp.epub`, format: 'LCP Encrypted EPUB', size: '2700000' },
	{ name: `book ${n}_djvu.txt`, format: 'DjVuTXT', size: '3400000' },
	{ name: `book ${n}_page_numbers.json`, format: 'Page Numbers JSON', size: '190000' },
	{ name: `book ${n}_jp2.zip`, format: 'Single Page Processed JP2 ZIP', size: '200000000' },
	{ name: `book ${n}_hocr.html`, format: 'hOCR', size: '50000000' },
	{ name: `book ${n}_djvu.xml`, format: 'Djvu XML', size: '29000000' },
];

describe('collectFileOptions()', () => {
	it('offers main formats first and every other file type behind the other group', () => {
		const files = [...volumeFiles(1), ...volumeFiles(2), ...volumeFiles(10)];
		const options = collectFileOptions('item1', files);
		expect(options).toHaveLength(27);
		expect([...new Set(options.filter((o) => o.group === 'main').map((o) => o.format))]).toEqual([
			'PDF',
			'EPUB',
			'FULL TEXT',
			'JSON',
		]);
		expect([...new Set(options.filter((o) => o.group === 'other').map((o) => o.format))]).toEqual([
			'TEXT PDF',
			'DjVu XML',
			'hOCR',
			'JP2 ZIP',
			'LCP EPUB',
		]);
		const pdfs = options.filter((o) => o.format === 'PDF');
		// Natural volume order, Image Container PDF wins over Additional Text PDF.
		expect(pdfs.map((o) => o.filename)).toEqual(['book 1.pdf', 'book 2.pdf', 'book 10.pdf']);
		expect(pdfs[0].label).toContain('1 ·');
		expect(pdfs[0].url).toBe('https://archive.org/download/item1/book%201.pdf');
		expect(options.filter((o) => o.group === 'other')).toHaveLength(15);
	});
});

describe('InternetArchiveProvider multi-file', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('sends the first PDF and catalogues every offered file', async () => {
		vi.stubGlobal('fetch', async () =>
			Response.json({
				metadata: { title: 'موسوعة الألقاب اليمنية' },
				files: [...volumeFiles(1), ...volumeFiles(2)],
			}),
		);
		const result = await new InternetArchiveProvider().download('https://archive.org/details/item1/', 'auto');
		expect(result.status).toBe('success');
		expect(result.media?.[0].filename).toBe('book 1.pdf');
		expect(result.fileOptions).toHaveLength(18);
		expect(result.caption).toContain('18 files available');
		expect(result.altFormat).toBeUndefined();
	});
});
