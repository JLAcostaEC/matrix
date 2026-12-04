<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import {
		MultiAnimation,
		Ssgoi,
		SsgoiLayoutBoundary,
		type SsgoiConfig,
		type TransitionConfig
	} from '@ssgoi/svelte';
	import { fade } from '@ssgoi/svelte/view-transitions';
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	let { children }: { children: Snippet } = $props();

	const effect = fade();
	const framework = {
		// SSGOI 7's legacy SvelteKit entry imports the removed $app/stores module.
		getRoute: () => ({ pathname: page.url.pathname }),
		onNavigate: (callback: Parameters<typeof onNavigate>[0]) => {
			onNavigate((navigation) => {
				// Shallow URL changes, such as picking a language, keep the current screen mounted.
				if (!navigation.shallow) return callback(navigation);
			});
		}
	};
	const transition: TransitionConfig<{ reducedMotion: boolean }> = {
		async prepare(args) {
			const reducedMotion = prefersReducedMotion.current;
			const outgoing = await args.from;
			if (args.signal?.aborted) return { reducedMotion: true };

			// SSGOI retains the outgoing node until the transition settles.
			const wasInert = outgoing.inert;
			outgoing.inert = true;
			args.onCleanup?.(() => (outgoing.inert = wasInert));
			if (!reducedMotion) await effect.prepare?.(args);
			return { reducedMotion };
		},
		animation: (args) => (args.reducedMotion ? new MultiAnimation([]) : effect.animation(args))
	};
	const config: SsgoiConfig = {
		transitions: [{ on: '/**', transition }]
	};
</script>

<div class="transition-region">
	<Ssgoi {config} {framework}>
		<SsgoiLayoutBoundary>
			{@render children()}
		</SsgoiLayoutBoundary>
	</Ssgoi>
</div>

<style>
	.transition-region {
		position: relative;
		z-index: 0;
		min-block-size: 100dvh;
		overflow-x: clip;
	}
</style>
