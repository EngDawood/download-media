import { describe, it, expect, vi, afterEach } from 'vitest';
import { TwitterProvider } from '../src/services/downloader/platforms/twitter';
import { detectMediaUrl } from '../src/utils/url-detector';

const POST_URL = 'https://x.com/crystal_dsgn/status/2137573535669243945';
const VIDEO_URL = 'https://video.twimg.com/amplify_video/1/vid/avc1/1280x720/clip.mp4?tag=29';

const TWEET_OK = {
	code: 200,
	tweet: {
		id: '2137573535669243945',
		text: 'Introducing Crystal',
		replies: 0,
		author: { screen_name: 'crystal_dsgn', avatar_url: 'https://pbs.twimg.com/avatar.png' },
		media: { all: [{ type: 'video', url: VIDEO_URL }], videos: [{ type: 'video', url: VIDEO_URL }] },
	},
};

/**
 * Stub fetch, answering FxTwitter from a queue of responders (one per attempt)
 * and btch with its current real-world X answers: AIO errors, the twitter
 * endpoint returns empty url objects. Records hosts touched, in order.
 */
const stubFetch = (fxResponders: Array<() => Response>) => {
	const calls: string[] = [];
	let fxAttempt = 0;
	vi.stubGlobal('fetch', async (input: string) => {
		if (input.includes('api.fxtwitter.com')) {
			calls.push('fxtwitter');
			const responder = fxResponders[Math.min(fxAttempt, fxResponders.length - 1)];
			fxAttempt++;
			return responder();
		}
		calls.push('btch');
		if (input.includes('/api/downloader/aio')) return Response.json({ error: 'Failed to obtain Cloudflare token' });
		return Response.json({ status: true, title: '', url: [{}, {}], creator: '@prm2.0' });
	});
	return calls;
};

describe('detectMediaUrl() — X/Twitter normalization', () => {
	it('normalizes every host variant to x.com and strips tracking params', () => {
		for (const link of [
			'https://x.com/crystal_dsgn/status/2137573535669243945?s=20',
			'https://www.x.com/crystal_dsgn/status/2137573535669243945?s=20',
			'https://twitter.com/crystal_dsgn/status/2137573535669243945?s=20',
			'https://www.twitter.com/crystal_dsgn/status/2137573535669243945',
			'https://mobile.twitter.com/crystal_dsgn/status/2137573535669243945',
			'https://fixupx.com/crystal_dsgn/status/2137573535669243945',
			'https://fxtwitter.com/crystal_dsgn/status/2137573535669243945',
		]) {
			expect(detectMediaUrl(link)).toEqual({ url: POST_URL, platform: 'X' });
		}
	});
});

describe('TwitterProvider FxTwitter retry', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('retries once after a 503 and serves the video without touching btch', async () => {
		const calls = stubFetch([() => new Response('busy', { status: 503 }), () => Response.json(TWEET_OK)]);
		const result = await new TwitterProvider('token').download(POST_URL, 'auto');
		expect(result.status).toBe('success');
		expect(result.media?.[0]).toEqual({ type: 'video', url: VIDEO_URL });
		expect(calls).toEqual(['fxtwitter', 'fxtwitter']);
	});

	it('retries once after a network/timeout throw', async () => {
		const calls = stubFetch([
			() => {
				throw new DOMException('The operation timed out', 'TimeoutError');
			},
			() => Response.json(TWEET_OK),
		]);
		const result = await new TwitterProvider('token').download(POST_URL, 'auto');
		expect(result.status).toBe('success');
		expect(calls).toEqual(['fxtwitter', 'fxtwitter']);
	});

	it('does not retry a 404 — a deleted tweet is a permanent answer', async () => {
		const calls = stubFetch([() => new Response('not found', { status: 404 })]);
		const result = await new TwitterProvider('token').download(POST_URL, 'auto');
		expect(result.status).toBe('error');
		expect(result.failureKind).toBe('gone');
		expect(calls).toEqual(['fxtwitter']);
	});

	it('falls through to btch only after both FxTwitter attempts fail', async () => {
		const calls = stubFetch([() => new Response('busy', { status: 503 })]);
		const result = await new TwitterProvider('token').download(POST_URL, 'auto');
		expect(result.status).toBe('error');
		expect(result.error).toContain('No media found in this X post');
		expect(calls.filter((c) => c === 'fxtwitter')).toHaveLength(2);
		expect(calls).toContain('btch');
	});
});

describe('TwitterProvider VxTwitter fallback', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('serves media from VxTwitter when FxTwitter is down, without touching btch', async () => {
		const calls: string[] = [];
		vi.stubGlobal('fetch', async (input: string) => {
			if (input.includes('api.fxtwitter.com')) {
				calls.push('fxtwitter');
				return new Response('busy', { status: 503 });
			}
			if (input.includes('api.vxtwitter.com')) {
				calls.push('vxtwitter');
				return Response.json({
					text: 'صباح الخير',
					user_screen_name: 'lvr_108',
					possibly_sensitive: false,
					media_extended: [{ type: 'video', url: VIDEO_URL, thumbnail_url: 'https://pbs.twimg.com/thumb.jpg' }],
				});
			}
			calls.push('btch');
			return Response.json({ status: true, title: '', url: [{}, {}] });
		});
		const result = await new TwitterProvider('token').download(POST_URL, 'auto');
		expect(result.status).toBe('success');
		expect(result.media?.[0]).toEqual({ type: 'video', url: VIDEO_URL });
		expect(calls).toEqual(['fxtwitter', 'fxtwitter', 'vxtwitter']);
	});
});
