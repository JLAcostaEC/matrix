<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import StatsCard from '#shared/composables/stats-card/stats-card.svelte';
	import { prefersDark } from '#shared/utils/theme.svelte.js';
	import type { ChartConfiguration } from 'chart.js';
	import { Card, ProgressBar } from 'fluentui-svelte';
	import {
		formatNumber,
		incomeTrends,
		metrics,
		orderTrends,
		sales,
		transactions
	} from '../../data/summary.js';
	import DashboardChart from '../../ui/dashboard-chart/dashboard-chart.svelte';
	import SalesOrders from '../../ui/sales-orders/sales-orders.svelte';
	import TrendCard from '../../ui/trend-card/trend-card.svelte';

	const total = sales.reduce((sum, item) => sum + item.value, 0);
	const salesColors = $derived(
		prefersDark.current
			? ['#60ccfe', '#24cf76', '#fce100', '#ff99a4']
			: ['#327fd4', '#128347', '#b88200', '#d94350']
	);
	const salesConfig = $derived<ChartConfiguration<'doughnut'>>({
		type: 'doughnut',
		data: {
			labels: sales.map((item) => item.label()),
			datasets: [
				{ data: sales.map((item) => item.value), backgroundColor: salesColors, borderWidth: 0 }
			]
		},
		options: { maintainAspectRatio: false, responsive: true, cutout: '70%', animation: false }
	});
</script>

<main class="dashboard" data-ssgoi-transition="/app/overview">
	<header class="top">
		<h1>{m.dashboard()}</h1>
	</header>

	<section class="metrics" aria-label={m.key_metrics()}>
		{#each metrics as metric (metric.label)}
			{#snippet image()}
				<span class="tile" data-tone={metric.tone} aria-hidden="true"><metric.icon /></span>
			{/snippet}
			<StatsCard
				cardAttributes={{ class: 'metric-card' }}
				title={metric.label()}
				description={formatNumber(metric.value, metric.money)}
				suffix={metric.money ? 'RD$' : undefined}
				boldDescription
				numeric
				{image}
			/>
		{/each}
	</section>

	<div class="trends">
		<TrendCard title={m.gross_income()} hint={m.income_chart_hint()} trends={incomeTrends} money />
		<TrendCard title={m.orders()} hint={m.orders_chart_hint()} trends={orderTrends} />
	</div>

	<div class="details">
		<Card as="section" orientation="vertical" class="dashboard-card">
			<h2>{m.transactions()}</h2>
			<ul class="transactions">
				{#each transactions as transaction (transaction.label)}
					<li>
						<span class="tile" data-tone={transaction.tone} aria-hidden="true">
							<transaction.icon />
						</span>
						<div class="transaction">
							<div>
								<strong>{transaction.label()}</strong>
								<span class="money">
									<small>RD$</small>
									{formatNumber(transaction.value, true)}
								</span>
							</div>
							<ProgressBar
								value={transaction.progress}
								aria-label={transaction.label()}
								status={transaction.tone === 'caution' ? 'paused' : undefined}
							/>
						</div>
					</li>
				{/each}
			</ul>
		</Card>

		<SalesOrders />

		<Card as="section" orientation="vertical" class="dashboard-card">
			<h2>{m.sales_analysis()}</h2>
			<div class="distribution">
				<DashboardChart config={salesConfig} label={m.sales_analysis()} />
				<div class="total"><strong>{total}</strong><span>{m.total()}</span></div>
			</div>
			<ul class="legend">
				{#each sales as item, index (item.label)}
					<li>
						<i style:background={salesColors[index]}></i>{item.label()}
						<strong>{item.value}</strong>
					</li>
				{/each}
			</ul>
		</Card>
	</div>

	<footer><span>{m.demo_data()}</span><span>Matrix ERP</span></footer>
</main>

<style>
	.dashboard {
		display: grid;
		grid-template-rows: auto auto auto 1fr auto;
		min-height: 100%;
		padding: 0 16px;
		gap: 16px;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 16px;
		min-height: 60px;
		border-bottom: 1px solid var(--fs-control-stroke-default);
	}
	.top h1 {
		margin: 0;
		font-size: 28px;
		line-height: 36px;
		font-weight: 600;
	}
	.metrics {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 16px;
		padding-bottom: 16px;
		border-bottom: 1px solid var(--fs-control-stroke-default);
	}
	.metrics :global(.metric-card) {
		padding: 8px;
		min-height: 76px;
		min-width: 0;
	}
	.trends,
	.details {
		display: grid;
		gap: 16px;
		align-items: stretch;
	}
	.trends {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.details {
		grid-template-columns: minmax(230px, 1fr) minmax(0, 2.2fr) minmax(210px, 1fr);
	}
	.dashboard :global(.dashboard-card) {
		padding: 16px;
		gap: 12px;
		min-width: 0;
	}
	h2 {
		font-size: 20px;
		line-height: 28px;
		font-weight: 600;
		margin: 0;
	}
	.tile {
		display: grid;
		place-items: center;
		flex: 0 0 auto;
		width: 36px;
		height: 36px;
		border-radius: 4px;
		font-size: 22px;
		color: var(--metric-tint);
		background: color-mix(in srgb, var(--metric-tint) 14%, transparent);
	}
	.metrics .tile {
		width: 32px;
		height: 32px;
	}
	[data-tone='success'] {
		--metric-tint: var(--fs-system-success);
	}
	[data-tone='neutral'] {
		--metric-tint: var(--fs-text-secondary);
	}
	[data-tone='attention'] {
		--metric-tint: var(--fs-accent-text-primary);
	}
	[data-tone='caution'] {
		--metric-tint: light-dark(#8a5b00, #fce100);
	}
	.transactions,
	.legend {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.transactions {
		display: grid;
		gap: 16px;
	}
	.transactions li {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.transaction {
		flex: 1;
		min-width: 0;
	}
	.transaction > div {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 4px;
	}
	.transaction strong {
		font-weight: 600;
		font-size: 13px;
	}
	.money {
		white-space: nowrap;
		font-size: 12px;
		color: var(--fs-text-secondary);
		font-variant-numeric: tabular-nums;
	}
	.money small {
		color: var(--fs-system-success);
		font-size: 10px;
	}
	.distribution {
		position: relative;
		width: 100%;
		height: 146px;
	}
	.total {
		position: absolute;
		inset: 0;
		display: grid;
		align-content: center;
		justify-items: center;
		pointer-events: none;
	}
	.total strong {
		font-size: 24px;
		line-height: 28px;
		font-weight: 600;
	}
	.total span {
		color: var(--fs-text-secondary);
		font-size: 12px;
	}
	.legend {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
	}
	.legend li {
		display: flex;
		gap: 4px;
		align-items: center;
		color: var(--fs-text-secondary);
		font-size: 11px;
	}
	.legend i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		flex: 0 0 auto;
	}
	.legend strong {
		margin-inline-start: auto;
		font-weight: 600;
	}
	footer {
		position: sticky;
		inset-block-end: 0;
		z-index: 1;
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 8px 0;
		background: var(--fs-solid-background-tertiary);
		color: var(--fs-text-secondary);
		font-size: 12px;
	}

	@media (max-width: 1350px) {
		.metrics {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.details {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.details :global(.dashboard-card:nth-child(2)) {
			grid-column: 1 / -1;
			grid-row: 2;
		}
	}
	@media (max-width: 880px) {
		.trends {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 680px) {
		.metrics {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 8px;
		}
		.details {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 480px) {
		.metrics {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
