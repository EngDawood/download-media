/**
 * Forwarder on the engdawood account. The engdawood.com zone lives there, so this Worker holds
 * dl.engdawood.com and passes every request to the real Worker on the dawood account.
 */
const UPSTREAM = 'https://download-media.dawod.workers.dev';

export default {
	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url);
		const target = new URL(url.pathname + url.search, UPSTREAM);
		const headers = new Headers(request.headers);
		headers.delete('host');
		headers.set('X-Forwarded-Host', url.host);
		const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
		// redirect: 'manual' hands upstream redirects to the client unchanged; the body streams both ways,
		// so MCP's SSE responses pass straight through.
		return fetch(target, { method: request.method, headers, body: hasBody ? request.body : undefined, redirect: 'manual' });
	},
};
