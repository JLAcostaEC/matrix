<script lang="ts">
	import { Card, CardHeader } from 'fluentui-svelte';
	import type { ComponentProps } from 'svelte';

	let {
		cardAttributes,
		title,
		description,
		prefix,
		suffix,
		boldDescription,
		numeric,
		...headerAttributes
	}: {
		prefix?: string;
		suffix?: string;
		boldDescription?: boolean;
		numeric?: boolean;
		cardAttributes?: ComponentProps<typeof Card>;
	} & ComponentProps<typeof CardHeader> = $props();
</script>

{#snippet _title()}
	<h2 class="caption-title caption">{title}</h2>
{/snippet}

{#snippet _description()}
	<div class="stats">
		{#if prefix}<span class="caption prefix stronger">{prefix}</span>{/if}
		<p class={[boldDescription && 'bold', numeric && 'numeric']}>{description}</p>
		{#if suffix}<span class="caption suffix stronger">{suffix}</span>{/if}
	</div>
{/snippet}

<Card {...cardAttributes}>
	<CardHeader title={_title} description={_description} {...headerAttributes} />
</Card>

<style>
	:global(.fs-card:not(:hover)) {
		box-shadow: unset !important;
	}
	.caption-title.caption {
		font-weight: 600;
		color: var(--fs-text-secondary);
	}
	.bold {
		font-weight: 600;
	}
	.numeric {
		font-size: clamp(16px, 1.25vw, 20px);
		font-variant-numeric: tabular-nums;
	}
	.stats {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 0.25rem;
	}
	.prefix {
		color: var(--fs-text-secondary);
	}
	.suffix {
		color: var(--fs-system-success);
	}
</style>
