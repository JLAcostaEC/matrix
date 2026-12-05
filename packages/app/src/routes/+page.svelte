<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import AppLoader from '#lib/shared/ui/app-loader.svelte/app-loader.svelte';
	import AppShell from '#shared/ui/app-shell/app-shell.svelte';
	import Login from '#modules/auth/views/login/login.svelte';
	import { demoParties } from '#modules/third-parties/data/summary.js';
	import type { PartyRecord } from '#modules/third-parties/types/party.js';

	let showDashboard = $state(false);
	let dashboardPending = $state(false);
	let dashboardError = $state(false);
	let dashboard = $state.raw<typeof import('#modules/dashboard/index.js')>();
	let activeView = $state<'dashboard' | 'third-parties'>('dashboard');
	let parties = $state<PartyRecord[]>([...demoParties]);

	const loading = $derived(showDashboard && !dashboard && !dashboardError);
	const minimalShell = $derived(loading || !showDashboard);

	$effect(() => {
		if (!showDashboard || dashboard || dashboardPending || dashboardError) return;

		dashboardPending = true;
		void import('#modules/dashboard/index.js').then(
			(module) => {
				dashboard = module;
				dashboardPending = false;
			},
			() => {
				dashboardError = true;
				dashboardPending = false;
			}
		);
	});
</script>

<AppShell
	hideSideNav={minimalShell}
	minimal={minimalShell}
	{activeView}
	onViewChange={(view: 'dashboard' | 'third-parties') => (activeView = view)}
	onSignOut={() => {
		activeView = 'dashboard';
		parties = [...demoParties];
		showDashboard = false;
	}}
>
	{#if loading}
		<AppLoader />
	{:else if !showDashboard}
		<Login onContinue={() => (showDashboard = true)} />
	{:else if activeView === 'third-parties'}
		{#await import('#modules/third-parties/index.js')}
			<AppLoader />
		{:then { ThirdParties }}
			<ThirdParties bind:records={parties} />
		{:catch}
			<p class="load-error" role="alert">{m.app_load_error()}</p>
		{/await}
	{:else if dashboard}
		<dashboard.Dashboard />
	{:else if dashboardError}
		<p class="load-error" role="alert" data-ssgoi-transition="/app/load-error">
			{m.app_load_error()}
		</p>
	{/if}
</AppShell>

<style>
	.load-error {
		padding: 16px;
		color: var(--fs-text-primary);
	}
</style>
