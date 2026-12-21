import { Hono } from 'hono';
import { createBot } from './services/telegram-bot/bot-factory';
import { getSession, setSession } from './utils/db';
import { handleSetup, runSetup } from './routes/setup';
import { DEPLOY_ID } from './_deploy-id';
import { localOnlyGuard, handleGetDashboard, handleGetTestUrls, handlePostTestUrls, handleTestDownload } from './routes/test-dashboard';
import { handleApiDownload } from './routes/api';
import { handleMcp, handleMcpMethodNotAllowed, handleMcpOptions } from './routes/mcp';
import { handleDocs, handleDocsAr, handleHome, handleHomeAr, handleRobots, handleSitemap } from './routes/site';
import { DAILY_SUMMARY_CRON, sendDailySummary } from './services/telegram-bot/daily-summary';

const DEPLOY_KV_KEY = 'deploy:id';

const app = new Hono<{ Bindings: Env }>();

// Public site — the Custom Domain routes every path here, so `/` needs an owner.
// English at the root, Arabic under /ar; both are static, no-JS pages.
app.get('/', handleHome);
app.get('/docs', handleDocs);
app.get('/ar', handleHomeAr);
app.get('/ar/', handleHomeAr);
app.get('/ar/docs', handleDocsAr);
app.get('/robots.txt', handleRobots);
app.get('/sitemap.xml', handleSitemap);

app.get('/health', (c) => c.json({ ok: true }));
app.get('/setup', handleSetup);

// Public download API (key-protected) — lets external apps download without the bot
app.post('/api/download', handleApiDownload);

// MCP server (key-protected) — same pipeline, exposed to AI agents over Streamable HTTP.
// The /mcp/:token form carries the key in the URL for clients that cannot send
// custom headers (claude.ai custom connectors); both forms are the same handler.
app.post('/mcp', handleMcp);
app.options('/mcp', handleMcpOptions);
app.get('/mcp', handleMcpMethodNotAllowed);
app.delete('/mcp', handleMcpMethodNotAllowed);
app.post('/mcp/:token', handleMcp);
app.options('/mcp/:token', handleMcpOptions);
app.get('/mcp/:token', handleMcpMethodNotAllowed);
app.delete('/mcp/:token', handleMcpMethodNotAllowed);

// Dev-only manual testing dashboard and APIs
app.get('/test', localOnlyGuard, handleGetDashboard);
app.get('/api/test-urls', localOnlyGuard, handleGetTestUrls);
app.post('/api/test-urls', localOnlyGuard, handlePostTestUrls);
app.post('/api/test-download', localOnlyGuard, handleTestDownload);

app.post('/telegram', async (c) => {
	const secret = c.req.header('X-Telegram-Bot-Api-Secret-Token');
	// Fail closed: without a configured secret there is no way to tell a real
	// Telegram update from a forged POST, so reject instead of accepting all.
	if (!c.env.TELEGRAM_WEBHOOK_SECRET) {
		return c.json({ error: 'Forbidden' }, 403);
	}
	if (secret !== c.env.TELEGRAM_WEBHOOK_SECRET) {
		return c.json({ error: 'Unauthorized' }, 401);
	}

	const db = c.env.download_media_bot_db;
	const update = await c.req.json();

	// Slow downloads (Facebook's fallback chain can run 60s+) routinely exceed Telegram's
	// webhook patience, and Telegram then retries the same update. Without this guard each
	// retry reprocesses it from scratch — duplicate "Downloading..." replies and duplicate
	// download attempts for the same message.
	if (typeof update.update_id === 'number') {
		const seen = await getSession(db, 'update_seen', update.update_id).catch(() => null);
		if (seen) return c.json({ ok: true });
		await setSession(db, 'update_seen', update.update_id, '1', 3600).catch(() => {});
	}

	// Auto-setup: run once per deploy (compare build-time ID against D1 config)
	const storedIdRow = await db
		.prepare(`SELECT value FROM app_config WHERE key = ?`)
		.bind(DEPLOY_KV_KEY)
		.first<{ value: string }>()
		.catch(() => null);
	if (storedIdRow?.value !== DEPLOY_ID) {
		const isLocal = new URL(c.req.url).hostname === 'localhost' || new URL(c.req.url).hostname === '127.0.0.1';
		c.executionCtx.waitUntil(
			db
				.prepare(`INSERT INTO app_config (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`)
				.bind(DEPLOY_KV_KEY, DEPLOY_ID)
				.run()
				.then(() => runSetup(c.env, !isLocal))
				.catch((err) => console.error('[auto-setup] Failed:', err)),
		);
	}

	const bot = createBot(c.env);
	await bot.init();
	// Awaited, not waitUntil'd. Cloudflare bounds how long waitUntil work may run after the
	// response is returned, and it was cancelling downloads mid-flight: the bot sent
	// "Downloading media..." and then went silent, because the send never got to run.
	// Handling the update inside the request lifetime gives it Telegram's webhook budget
	// (~60s) instead of the shorter post-response window.
	await bot.handleUpdate(update).catch((err) => console.error('[webhook] Unhandled update error:', err));
	return c.json({ ok: true });
});

export default {
	fetch: app.fetch,
	// Daily usage summary to the admin (23:00 Riyadh = 20:00 UTC).
	// The cron is registered in wrangler.bot.jsonc only — the API/MCP
	// Worker (wrangler.jsonc) has no scheduled trigger.
	async scheduled(controller: ScheduledController, env: Env, _ctx: ExecutionContext): Promise<void> {
		if (controller.cron !== DAILY_SUMMARY_CRON) return;
		try {
			await sendDailySummary(env);
		} catch (err) {
			console.error('[scheduled] Daily summary failed:', err);
			throw err;
		}
	},
};
