<script lang="ts">
	import AppLoader from '#lib/shared/ui/app-loader.svelte/app-loader.svelte';
	import Login from '#modules/auth/views/login/login.svelte';
	import { Dashboard } from '#modules/dashboard/index.js';
	import { demoParties } from '#modules/third-parties/data/summary.js';
	import { ThirdParties } from '#modules/third-parties/index.js';
	import AppShell from '#shared/ui/app-shell/app-shell.svelte';

	const loadingDelay = 600;

	let screen = $state<'login' | 'loading' | 'workspace'>('login');
	let activeView = $state<'dashboard' | 'third-parties'>('dashboard');

	const minimalShell = $derived(screen !== 'workspace');

	$effect(() => {
		if (screen !== 'loading') return;

		const timer = setTimeout(() => (screen = 'workspace'), loadingDelay);
		return () => clearTimeout(timer);
	});
</script>

<AppShell
	hideSideNav={minimalShell}
	minimal={minimalShell}
	{activeView}
	onViewChange={(view: 'dashboard' | 'third-parties') => (activeView = view)}
	onSignOut={() => {
		activeView = 'dashboard';
		screen = 'login';
	}}
>
	{#if screen === 'loading'}
		<AppLoader />
	{:else if screen === 'login'}
		<Login onContinue={() => (screen = 'loading')} />
	{:else if activeView === 'third-parties'}
		<ThirdParties records={demoParties} />
	{:else}
		<Dashboard />
	{/if}
</AppShell>
