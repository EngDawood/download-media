import type { IDownloaderProvider } from '../../../types/downloader-provider';
import type { DownloaderMode, DownloaderResult, FileOption } from '../../../types/downloader';
import { classifyError, kindFromStatus } from '../failure';
import { BROWSER_UA, formatFileSize } from '../media-helpers';

interface IaFile {
	name: string;
	format?: string;
	size?: string;
	/** `"true"` on files that exist but are not publicly downloadable. */
	private?: string;
}

interface IaMetadata {
	is_dark?: boolean;
	files?: IaFile[];
	metadata?: { title?: string | string[]; 'access-restricted-item'?: string };
}

/** Item id from /details/, /download/, /stream/ or /embed/ URLs. */
const ITEM_ID_RE = /^\/(?:details|download|stream|embed)\/([^/?#]+)/;

/** A link straight to one stored file: `https://ia600705.us.archive.org/34/items/<id>/<path>`. */
const STORED_FILE_RE = /^\/\d+\/items\/[^/]+\/(.+)$/;

/**
 * Readable PDF formats, best first. Borrow-only books carry only an encrypted ACS/LCP file
 * (a different format label), so matching on the label keeps those out.
 */
const PDF_FORMATS = ['Text PDF', 'Image Container PDF', 'Additional Text PDF', 'PDF'];

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** `/download/<id>/<name>` is the stable address; it redirects to whichever storage node holds the file. */
const fileUrl = (id: string, name: string) => `https://archive.org/download/${id}/${name.split('/').map(encodeURIComponent).join('/')}`;

function pickPdf(files: IaFile[]): IaFile | undefined {
	for (const format of PDF_FORMATS) {
		const hit = files.find((f) => f.format === format && f.private !== 'true' && /\.pdf$/i.test(f.name));
		if (hit) return hit;
	}
	return undefined;
}

const pickEpub = (files: IaFile[]): IaFile | undefined => files.find((f) => f.format === 'EPUB' && f.private !== 'true');

/**
 * The formats worth offering from an item, most-needed first. A scanned book
 * item carries ~14 files per volume (JP2 zip, hOCR, DjVu XML, scandata,
 * torrent, encrypted LCP…); users actually want the readable/renderable
 * ones: PDF, EPUB, the OCR full text, and the page-numbers JSON. Audio/video
 * items get their common renditions the same way.
 */
const OFFERED_FORMATS: Array<{ label: string; formats: string[]; ext: RegExp }> = [
	{ label: 'PDF', formats: PDF_FORMATS, ext: /\.pdf$/i },
	{ label: 'EPUB', formats: ['EPUB'], ext: /\.epub$/i },
	{ label: 'FULL TEXT', formats: ['DjVuTXT'], ext: /\.txt$/i },
	{ label: 'JSON', formats: ['Page Numbers JSON'], ext: /\.json$/i },
	{ label: 'MP4', formats: ['MPEG4', 'h.264', 'h.264 IA'], ext: /\.mp4$/i },
	{ label: 'MP3', formats: ['VBR MP3', 'MP3'], ext: /\.mp3$/i },
	{ label: 'FLAC', formats: ['Flac', 'FLAC'], ext: /\.flac$/i },
];

/** Volume/part marker from a filename stem: `… 3_text` → '3', else the stem itself. */
function volumeLabel(filename: string): string {
	const stem = filename.replace(/\.[^.]+$/, '').replace(/_(djvu|text|page_numbers)$/i, '');
	const trailing = stem.match(/(\d+)\s*$/);
	return trailing ? trailing[1] : stem.length > 28 ? `${stem.slice(0, 27)}…` : stem;
}

/**
 * Every offered file in the item, grouped by format and naturally sorted so
 * volume 2 comes before volume 10. One entry per (format, volume): when an
 * item carries both an Image Container PDF and an Additional Text PDF for
 * the same volume, the better-labelled one wins via PDF_FORMATS order.
 */
export function collectFileOptions(id: string, files: IaFile[]): FileOption[] {
	const options: FileOption[] = [];
	for (const { label, formats, ext } of OFFERED_FORMATS) {
		const byVolume = new Map<string, { file: IaFile; rank: number }>();
		for (const file of files) {
			if (file.private === 'true' || !file.format || !ext.test(file.name)) continue;
			const rank = formats.indexOf(file.format);
			if (rank < 0) continue;
			const filename = file.name.split('/').pop() ?? file.name;
			const volume = volumeLabel(filename);
			const existing = byVolume.get(volume);
			if (!existing || rank < existing.rank) byVolume.set(volume, { file, rank });
		}
		const group = [...byVolume.entries()]
			.sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
			.map(([volume, { file }]) => {
				const filename = file.name.split('/').pop() ?? file.name;
				const filesize = Number(file.size) || undefined;
				const size = formatFileSize(filesize);
				return {
					format: label,
					label: size ? `${volume} · ${size}` : volume,
					url: fileUrl(id, file.name),
					filename,
					filesize,
				};
			});
		options.push(...group);
	}
	return options;
}

/**
 * Internet Archive books and documents. The metadata API lists every file in an item, so the
 * PDF is found by its format label rather than guessed from the filename. The EPUB, when the
 * item has one, is offered afterwards as an alternate format (and sent as the file if there is no PDF).
 */
export class InternetArchiveProvider implements IDownloaderProvider {
	readonly platforms = ['archive.org'];

	async download(url: string, _mode: DownloaderMode): Promise<DownloaderResult> {
		let id: string | undefined;
		try {
			const { hostname, pathname } = new URL(url);
			// Already the file itself — nothing to look up.
			const stored = hostname !== 'archive.org' && hostname !== 'www.archive.org' ? STORED_FILE_RE.exec(pathname)?.[1] : undefined;
			if (stored) {
				const filename = decodeURIComponent(stored.split('/').pop() ?? stored);
				return {
					status: 'success',
					media: [{ type: 'document', url, filename }],
					title: filename,
					caption: `📄 <b>${escapeHtml(filename)}</b>`,
				};
			}
			id = decodeURIComponent(ITEM_ID_RE.exec(pathname)?.[1] ?? '');
		} catch {
			/* malformed URL — handled below */
		}
		if (!id) return { status: 'error', error: 'Send a link to a single archive.org item', failureKind: 'unsupported' };

		let data: IaMetadata;
		try {
			const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(id)}`, {
				headers: { 'User-Agent': BROWSER_UA },
				signal: AbortSignal.timeout(15_000),
			});
			if (!res.ok) return { status: 'error', error: `archive.org returned ${res.status}`, failureKind: kindFromStatus(res.status) };
			data = (await res.json()) as IaMetadata;
		} catch (e) {
			return { status: 'error', error: (e as Error).message || 'Failed to reach archive.org', failureKind: classifyError(e) };
		}

		// A missing item answers 200 with an empty object.
		if (!data.files?.length) return { status: 'error', error: 'This archive.org item does not exist', failureKind: 'gone' };

		const pdf = pickPdf(data.files);
		const epub = pickEpub(data.files);
		const fileOptions = collectFileOptions(id, data.files);
		const main =
			pdf ??
			epub ??
			data.files.find((f) => f.private !== 'true' && ['DjVuTXT', 'MPEG4', 'h.264', 'VBR MP3', 'MP3'].includes(f.format ?? ''));
		if (!main) {
			const borrowOnly = data.metadata?.['access-restricted-item'] === 'true' || data.is_dark;
			return {
				status: 'error',
				error: borrowOnly
					? 'This item is borrow-only on archive.org and has no downloadable files'
					: 'No downloadable PDF, EPUB or text found in this archive.org item',
				failureKind: borrowOnly ? 'unsupported' : 'gone',
			};
		}

		const rawTitle = data.metadata?.title;
		const title = (Array.isArray(rawTitle) ? rawTitle[0] : rawTitle) || id;
		const filename = main.name.split('/').pop() ?? main.name;
		const filesize = Number(main.size) || undefined;
		const size = formatFileSize(filesize);
		// With a picker catalogue the single alt-format button is redundant.
		const alt = pdf && epub && fileOptions.length <= 1 ? epub : undefined;
		const filesLine = fileOptions.length > 1 ? `\n📚 ${fileOptions.length} files available` : '';
		return {
			status: 'success',
			media: [{ type: 'document', url: fileUrl(id, main.name), filename, filesize }],
			title,
			caption: `📄 <b>${escapeHtml(title)}</b>${size ? `\n${size}` : ''}${filesLine}`,
			altFormat: alt && { label: 'epub', url: fileUrl(id, alt.name), filename: alt.name.split('/').pop() ?? alt.name },
			fileOptions: fileOptions.length > 1 ? fileOptions : undefined,
		};
	}
}
