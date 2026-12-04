import { defineConfig } from '@playwright/test';

export default defineConfig({
	use: { browserName: 'chromium', baseURL: 'http://127.0.0.1:4174' },
	webServer: {
		command:
			'pnpm build && pnpm exec wrangler dev --ip 127.0.0.1 --port 4174 --var BRIDGE_ORIGIN:http://127.0.0.1:4174 --var SUPABASE_URL:http://127.0.0.1:4175 --var SUPABASE_KEY:test-publishable-key',
		url: 'http://127.0.0.1:4174',
		timeout: 120_000
	},
	testMatch: '**/*.e2e.{ts,js}'
});
