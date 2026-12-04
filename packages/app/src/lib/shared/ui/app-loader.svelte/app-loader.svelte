<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import logo from '#shared/assets/favicon-white.png';
	import { ProgressRing } from 'fluentui-svelte';
</script>

<main class="app-loader" aria-busy="true" data-ssgoi-transition="/app/loading">
	<img src={logo} alt="" />
	<ProgressRing indeterminate hideRail size={32} aria-label={m.app_loading()} />
</main>

<style>
	.app-loader {
		display: grid;
		flex: 1 1 auto;
		min-block-size: 0;
		grid-template-rows: 1fr auto 1fr;
		place-items: center;
		--fs-accent-fill-default: var(--shell-foreground);
	}

	img {
		grid-row: 2;
		inline-size: clamp(96px, 22vmin, 176px);
		block-size: auto;
	}

	.app-loader :global(.progress-ring) {
		grid-row: 3;
	}
</style>
