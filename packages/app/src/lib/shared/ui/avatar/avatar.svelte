<script lang="ts">
	import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
	import { Avatar as FluentAvatar } from 'fluentui-svelte';
	import type { AvatarProps } from './types.js';

	let { name, file, size, decorative = false }: AvatarProps = $props();
	let source = $state<string>();

	$effect(() => {
		if (!file) {
			source = undefined;
			return;
		}

		const url = URL.createObjectURL(file);
		source = url;
		return () => URL.revokeObjectURL(url);
	});
</script>

{#if name || source}
	<FluentAvatar
		class="app-avatar"
		{name}
		{size}
		image={source ? { src: source } : undefined}
		aria-hidden={decorative || undefined}
	/>
{:else}
	<span class="avatar-placeholder" style:--avatar-size={`${size}px`} aria-hidden="true">
		<PersonRegular width="42%" height="42%" />
	</span>
{/if}

<style>
	:global(.app-avatar .fs-avatar-image) {
		object-fit: cover;
	}
	.avatar-placeholder {
		display: grid;
		place-items: center;
		inline-size: var(--avatar-size);
		block-size: var(--avatar-size);
		border-radius: 50%;
		background: var(--fs-system-neutral-bg);
		color: var(--fs-text-secondary);
	}
</style>
