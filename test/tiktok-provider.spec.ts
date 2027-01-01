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
		// Slideshow images send as photos, keeping the original filename for Full Resolution.
		expect(result.media).toEqual([
			{ type: 'photo', url: 'https://p16-common-sign.tiktokcdn.com/a.jpeg', filename: 'a.jpeg' },
			{ type: 'photo', url: 'https://p16-common-sign.tiktokcdn.com/b.jpeg', filename: 'b.jpeg' },
		]);
		expect(calls[0]).toBe('tikwm');
		expect(calls).toContain('cobalt');
	});
});

describe('fetchLivePhotoClips', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('returns only the live (video) slides from the cobalt picker', async () => {
		vi.stubGlobal('fetch', async () =>
			Response.json({
				status: 'picker',
				picker: [
					{ type: 'photo', url: 'https://p16-common-sign.tiktokcdn.com/a.jpeg' },
					{ type: 'video', url: 'https://v16.tiktokcdn.com/live1.mp4' },
					{ type: 'video', url: 'https://v16.tiktokcdn.com/live2.mp4' },
				],
			}),
		);
		const { fetchLivePhotoClips } = await import('../src/services/downloader/platforms/tiktok');
		expect(await fetchLivePhotoClips(POST_URL)).toEqual([
			{ type: 'video', url: 'https://v16.tiktokcdn.com/live1.mp4', filename: 'live-photo-1.mp4' },
			{ type: 'video', url: 'https://v16.tiktokcdn.com/live2.mp4', filename: 'live-photo-2.mp4' },
		]);
	});
});
