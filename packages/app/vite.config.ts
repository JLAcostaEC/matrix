import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { anchors } from '@mdsvex/plugin-anchors';
import { callouts } from '@mdsvex/plugin-callouts';
import { citations } from '@mdsvex/plugin-citations';
import { code_blocks } from '@mdsvex/plugin-code-blocks';
import { diagram } from '@mdsvex/plugin-diagram';
import { elements } from '@mdsvex/plugin-elements';
import { embeds } from '@mdsvex/plugin-embeds';
import { emoji } from '@mdsvex/plugin-emoji';
import { external_links } from '@mdsvex/plugin-external-links';
import { figures } from '@mdsvex/plugin-figures';
import { numbering } from '@mdsvex/plugin-numbering';
import { page_data } from '@mdsvex/plugin-page-data';
import { references } from '@mdsvex/plugin-references';
import { steps } from '@mdsvex/plugin-steps';
import { tabs } from '@mdsvex/plugin-tabs';
import { toc } from '@mdsvex/plugin-toc';
import adapter from '@sveltejs/adapter-static';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import { mdsvex } from 'mdsvex';
import process from 'node:process';
import { defineConfig } from 'vitest/config';

const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
	plugins: [
		svelteDevtools(),
		mdsvex({
			heading_ids: true,
			unwrap_images: true,
			plugins: [
				callouts(),
				elements(),
				steps(),
				tabs(),
				emoji(),
				code_blocks(),
				diagram(),
				embeds(),
				figures(),
				anchors(),
				toc(),
				external_links(),
				references(),
				citations(),
				numbering(),
				page_data()
			]
		}),
		enhancedImages(),
		sveltekit({
			preprocess: vitePreprocess(),
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
				experimental: { async: true }
			},
			adapter: adapter({ fallback: 'index.html' }),
			experimental: { remoteFunctions: true, forkPreloads: true },
			version: { pollInterval: 0 }
		}),
		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			emitTsDeclarations: true,
			strategy: ['url', 'baseLocale']
		})
	],
	clearScreen: false,
	server: {
		port: 1420,
		strictPort: true,
		host: host || '127.0.0.1',
		ws: host ? { protocol: 'ws', host, port: 1421 } : undefined,
		watch: { ignored: ['**/src-tauri/**'] }
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						connectTimeout: 120_000,
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.{svelte.test,svelte.spec}.{js,ts}']
				}
			}
		]
	},
	devtools: { apply: 'serve', clientAuth: true }
});
