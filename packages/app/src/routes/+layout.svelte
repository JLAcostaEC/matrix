<script lang="ts">
	import { page } from '$app/state';
	import { getLocaleForUrl, getTextDirection, overwriteGetLocale } from '#lib/paraglide/runtime.js';
	import AppTransitions from '#shared/ui/app-transitions/app-transitions.svelte';
	import { FluentUISvelte } from 'fluentui-svelte';
	import { ModeWatcher } from 'mode-watcher';
	import 'fluentui-svelte/reset.css';
	import 'fluentui-svelte/theme.css';
	import 'fluentui-svelte/typography.css';
	import 'fluentui-svelte/class-darkmode.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const locale = $derived(getLocaleForUrl((page.shallow?.url ?? page.url).href));

	// Let Paraglide messages track route changes without remounting the current view.
	if (typeof window !== 'undefined') overwriteGetLocale(() => locale);

	$effect(() => {
		document.documentElement.lang = locale;
		document.documentElement.dir = getTextDirection(locale);
	});
</script>

<ModeWatcher />
<FluentUISvelte>
	<AppTransitions>
		{@render children()}
	</AppTransitions>
</FluentUISvelte>

<style>
	:root {
		--fs-accent-light-3: 206, 152, 149;
		--fs-accent-light-2: 102, 8, 19;
		--fs-accent-light-1: 84, 0, 11;
		--fs-accent-base: 113, 14, 24;
		--fs-accent-dark-1: 102, 8, 19;
		--fs-accent-dark-2: 64, 3, 8;
		--fs-accent-dark-3: 27, 0, 1;
		--fs-text-on-accent-primary: light-dark(#fff, #fff);
		--fs-text-on-accent-secondary: light-dark(#fff, #fff);
	}

	:is(html:has(.dark), html.dark):root {
		--fs-text-on-accent-primary: #fff;
		--fs-text-on-accent-secondary: #fff;
	}
	:global(body) {
		margin: 0;
		font-family: 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif;
		color: var(--fs-text-primary);
	}
</style>
