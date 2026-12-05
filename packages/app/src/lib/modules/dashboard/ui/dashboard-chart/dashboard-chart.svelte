<script lang="ts" generics="Kind extends 'line' | 'doughnut'">
	import {
		ArcElement,
		CategoryScale,
		Chart,
		DoughnutController,
		LinearScale,
		LineController,
		LineElement,
		PointElement,
		Tooltip,
		type ChartConfiguration
	} from 'chart.js';

	Chart.register(
		ArcElement,
		CategoryScale,
		DoughnutController,
		LinearScale,
		LineController,
		LineElement,
		PointElement,
		Tooltip
	);

	let { label, config }: { label: string; config: ChartConfiguration<Kind> } = $props();
	let canvas: HTMLCanvasElement | undefined = $state();

	$effect(() => {
		if (!canvas) return;
		const chart = new Chart(canvas, config);
		return () => chart.destroy();
	});
</script>

<div class="chart" role="img" aria-label={label}>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
</div>

<style>
	.chart {
		position: relative;
		width: 100%;
		height: 100%;
		min-width: 0;
	}
</style>
