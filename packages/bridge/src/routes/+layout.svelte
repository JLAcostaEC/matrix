<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { Card } from 'fluentui-svelte';
	import 'fluentui-svelte/theme.css';
	import 'fluentui-svelte/media-darkmode.css';
	import { getLocale, getTextDirection } from '#lib/paraglide/runtime.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	afterNavigate(() => {
		const locale = getLocale();
		document.documentElement.lang = locale;
		document.documentElement.dir = getTextDirection(locale);
	});
</script>

<main>
	<Card>
		<div class="content">
			{@render children()}
		</div>
	</Card>
</main>

<style>
	:global(body) {
		margin: 0;
		background: light-dark(#f3f3f3, #202020);
		color: var(--fs-text-primary);
		color-scheme: light dark;
		font-family: 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif;
		font-size: 0.875rem;
		line-height: 1.25rem;
	}

	main {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		min-height: 100dvh;
		padding: 24px;
	}

	.content {
		width: min(100%, 26rem);
		box-sizing: border-box;
		padding: 16px;
		overflow-wrap: anywhere;
	}

	.content :global(h1) {
		margin: 0 0 8px;
		font-size: 1.75rem;
		font-weight: 600;
		line-height: 2.25rem;
	}
</style>
