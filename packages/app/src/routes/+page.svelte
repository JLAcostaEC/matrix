<script lang="ts">
	import AppLoader from '#lib/shared/ui/app-loader.svelte/app-loader.svelte';
	import Login from '#modules/auth/views/login/login.svelte';
	import { Dashboard } from '#modules/dashboard/index.js';
	import { demoParties } from '#modules/third-parties/data/summary.js';
	import { ThirdParties } from '#modules/third-parties/index.js';
	import AppShell from '#shared/ui/app-shell/app-shell.svelte';
	import { provideViewTransition } from '#shared/utils/view-transition.js';

	const loadingDelay = 600;

	let screen = $state<'login' | 'loading' | 'workspace'>('login');
	let activeView = $state<'dashboard' | 'third-parties'>('dashboard');
	let scrollViewport = $state<HTMLElement | null>(null);

	const minimalShell = $derived(screen !== 'workspace');
	const { navigate } = provideViewTransition(() => scrollViewport);

	$effect(() => {
		if (screen !== 'loading') return;

		const timer = setTimeout(() => navigate(() => (screen = 'workspace')), loadingDelay);
		return () => clearTimeout(timer);
	});
</script>

<AppShell
	hideSideNav={minimalShell}
	minimal={minimalShell}
	{activeView}
	bind:scrollViewport
	onViewChange={(view: 'dashboard' | 'third-parties') => {
		if (view !== activeView) navigate(() => (activeView = view));
	}}
	onSignOut={() =>
		navigate(() => {
			activeView = 'dashboard';
			screen = 'login';
		})}
>
	{#if screen === 'loading'}
		<AppLoader />
	{:else if screen === 'login'}
		<Login onContinue={() => navigate(() => (screen = 'loading'))} />
	{:else if activeView === 'third-parties'}
		<ThirdParties records={demoParties} />
	{:else}
		<Dashboard />
	{/if}
</AppShell>
