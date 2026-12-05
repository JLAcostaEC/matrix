<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { prefersDark } from '#shared/utils/theme.svelte.js';
	import type { ChartConfiguration, TooltipItem } from 'chart.js';
	import { Card } from 'fluentui-svelte';
	import { formatNumber, type incomeTrends } from '../../data/summary.js';
	import DashboardChart from '../dashboard-chart/dashboard-chart.svelte';

	let {
		title,
		hint,
		trends,
		money = false
	}: {
		title: string;
		hint: string;
		trends: ReadonlyArray<{
			label: (typeof incomeTrends)[number]['label'];
			total: number;
			data: readonly number[];
		}>;
		money?: boolean;
	} = $props();
	const colors = $derived(
		prefersDark.current ? ['#60ccfe', '#fce100', '#a9b7c8'] : ['#0874dc', '#ac7500', '#6a7c90']
	);
	const config = $derived<ChartConfiguration<'line'>>({
		type: 'line',
		data: {
			labels: Array.from({ length: 14 }, (_, index) => String(index + 1)),
			datasets: trends.map((series, index) => ({
				label: series.label(),
				data: [...series.data],
				borderColor: colors[index],
				backgroundColor: colors[index],
				borderWidth: 2,
				tension: 0.4,
				pointRadius: 0,
				pointHoverRadius: 4,
				pointHitRadius: 12
			}))
		},
		options: {
			responsive: true,
			maintainAspectRatio: false,
			animation: false,
			interaction: { intersect: false, mode: 'index' },
			scales: {
				x: {
					ticks: { display: false },
					border: { display: false },
					grid: { color: prefersDark.current ? '#ffffff13' : '#19385b12', drawTicks: false }
				},
				y: {
					min: 0,
					ticks: { display: false, maxTicksLimit: 6 },
					border: { display: false },
					grid: { color: prefersDark.current ? '#ffffff13' : '#19385b12', drawTicks: false }
				}
			},
			plugins: {
				tooltip: {
					callbacks: {
						title: ([item]: TooltipItem<'line'>[]) => m.chart_day({ day: item.label }),
						label: (item: TooltipItem<'line'>) => {
							const value = item.parsed.y ?? 0;
							return `${item.dataset.label} · ${money ? 'RD$ ' : ''}${formatNumber(money ? value * 1000 : Math.round(value), money)}`;
						}
					}
				}
			}
		}
	});
</script>

<Card as="section" orientation="vertical" class="dashboard-card">
	<header>
		<div>
			<h2>{title}</h2>
			<p>{hint}</p>
		</div>
		<ul aria-label={m.chart_legend()}>
			{#each trends as trend, index (trend.label)}
				<li>
					<strong>
						{money ? 'RD$ ' : ''}{formatNumber(trend.total, false)}
					</strong>
					<span>
						<i style:background={colors[index]}></i>{trend.label()}
					</span>
				</li>
			{/each}
		</ul>
	</header>
	<div class="plot">
		<DashboardChart {config} label={title} />
	</div>
</Card>

<style>
	:global(.dashboard-card:not(:hover)) {
		box-shadow: unset !important;
	}
	header {
		display: flex;
		justify-content: space-between;
		align-items: start;
		gap: 12px;
		flex-wrap: wrap;
	}
	h2 {
		font-size: 20px;
		line-height: 28px;
		font-weight: 600;
		margin: 0;
	}
	p {
		color: var(--fs-text-secondary);
		font-size: 12px;
		margin: 0;
	}
	ul {
		display: flex;
		gap: 16px;
		padding: 0;
		margin: 0;
		list-style: none;
	}
	li {
		display: grid;
		gap: 4px;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	strong {
		font-size: 15px;
		font-weight: 600;
	}
	li span {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--fs-text-secondary);
		font-size: 11px;
	}
	i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}
	.plot {
		height: clamp(180px, 26vh, 260px);
		margin-top: 4px;
	}
</style>
