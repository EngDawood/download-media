import { describe, it, expect, vi, afterEach } from 'vitest';
import { TikTokProvider } from '../src/services/downloader/platforms/tiktok';

const POST_URL = 'https://vt.tiktok.com/YSJmsNBUuK/';

describe('TikTokProvider cobalt fallback', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('serves a photo slideshow from cobalt when tikwm and direct miss', async () => {
		const calls: string[] = [];
		vi.stubGlobal('fetch', async (input: string) => {
			if (input.includes('tikwm.com')) {
				calls.push('tikwm');
				return Response.json({ code: -1, msg: 'Free Api Limit' });
			}
			if (input.includes('cobalt')) {
				calls.push('cobalt');
				return Response.json({
					status: 'picker',
					picker: [
						{ type: 'photo', url: 'https://p16-common-sign.tiktokcdn.com/a.jpeg' },
						{ type: 'photo', url: 'https://p16-common-sign.tiktokcdn.com/b.jpeg' },
					],
				});
			}
			calls.push('other');
			return new Response('blocked', { status: 403 });
		});
		const result = await new TikTokProvider().download(POST_URL, 'auto');
		expect(result.status).toBe('success');
		// Slideshow images are original files (documents), not recompressed photos.
		expect(result.media).toEqual([
			{ type: 'document', url: 'https://p16-common-sign.tiktokcdn.com/a.jpeg', filename: 'a.jpeg' },
			{ type: 'document', url: 'https://p16-common-sign.tiktokcdn.com/b.jpeg', filename: 'b.jpeg' },
		]);
		expect(calls[0]).toBe('tikwm');
		expect(calls).toContain('cobalt');
	});
});
