<script lang="ts">
	import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
	import { Avatar } from 'fluentui-svelte';

	let { name, file, size }: { name: string; file?: File; size: number } = $props();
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
	<Avatar
		class="party-avatar"
		{name}
		{size}
		image={source ? { src: source } : undefined}
		aria-hidden="true"
	/>
{:else}
	<span class="party-logo" style:--logo-size={`${size}px`} aria-hidden="true">
		<PersonRegular width="42%" height="42%" />
	</span>
{/if}

<style>
	:global(.party-avatar .fs-avatar-image) {
		object-fit: cover;
	}
	.party-logo {
		display: grid;
		place-items: center;
		inline-size: var(--logo-size);
		block-size: var(--logo-size);
		border-radius: 50%;
		background: var(--fs-system-neutral-bg);
		color: var(--fs-text-secondary);
	}
</style>
