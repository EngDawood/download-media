import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test';
import { env, exports as workerExports } from 'cloudflare:workers';
import { describe, it, expect } from 'vitest';
import worker from '../src';

describe('Download Media Bot', () => {
	describe('request for /health', () => {
		it('responds with ok: true (unit style)', async () => {
			const request = new Request<unknown, IncomingRequestCfProperties>('http://example.com/health');
			const ctx = createExecutionContext();
			const response = await worker.fetch(request, env, ctx);
			await waitOnExecutionContext(ctx);
			expect(await response.json()).toEqual({ ok: true });
		});

		it('responds with ok: true (integration style)', async () => {
			const request = new Request('http://example.com/health');
			const response = await workerExports.default.fetch(request);
			expect(await response.json()).toEqual({ ok: true });
		});
	});

	describe('request for /telegram (unauthorized)', () => {
		it('returns 403 if the webhook secret is not configured', async () => {
			const request = new Request('http://example.com/telegram', {
				method: 'POST',
				body: JSON.stringify({}),
			});
			const response = await worker.fetch(request, { ...env, TELEGRAM_WEBHOOK_SECRET: undefined }, createExecutionContext());
			expect(response.status).toBe(403);
		});

		it('returns 401 if secret is missing', async () => {
			const request = new Request('http://example.com/telegram', {
				method: 'POST',
				body: JSON.stringify({}),
			});
			const response = await worker.fetch(request, { ...env, TELEGRAM_WEBHOOK_SECRET: 'test-secret' }, createExecutionContext());
			expect(response.status).toBe(401);
		});
	});
});
