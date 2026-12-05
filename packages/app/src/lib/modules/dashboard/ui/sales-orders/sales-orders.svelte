<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import {
		Avatar,
		Badge,
		Card,
		Table,
		TableBody,
		TableCell,
		TableHeader,
		TableHeaderCell,
		TableRow
	} from 'fluentui-svelte';
	import { formatNumber, formatOrderDate, orders, orderStatuses } from '../../data/summary.js';
</script>

<Card as="section" orientation="vertical" class="dashboard-card">
	<h2>{m.sales_orders()}</h2>
	<div class="table-window">
		<Table size="small" aria-label={m.sales_orders()}>
			<TableHeader>
				<TableRow>
					<TableHeaderCell>{m.customer()}</TableHeaderCell>
					<TableHeaderCell>{m.created_at()}</TableHeaderCell>
					<TableHeaderCell>{m.assigned_to()}</TableHeaderCell>
					<TableHeaderCell>{m.current_amount()}</TableHeaderCell>
					<TableHeaderCell>{m.status()}</TableHeaderCell>
				</TableRow>
			</TableHeader>
			<TableBody>
				{#each orders as order (order.id)}
					<TableRow>
						<TableCell>
							<div class="customer">
								<Avatar size={22} name={order.client} color="colorful" /><span>{order.client}</span>
							</div>
						</TableCell>
						<TableCell>
							<time datetime={order.date}>{formatOrderDate(order.date, getLocale())}</time>
						</TableCell>
						<TableCell>
							<div class="assignees">
								{#each order.assignees as name (name)}
									<Avatar size={20} {name} title={name} color="colorful" />
								{/each}
							</div>
						</TableCell>
						<TableCell>
							<span class="number"><small>RD$</small> {formatNumber(order.amount, true)}</span>
						</TableCell>
						<TableCell>
							<Badge
								size={18}
								shape="rounded"
								appearance="tint"
								color={orderStatuses[order.status].color}
							>
								{orderStatuses[order.status].label()}
							</Badge>
						</TableCell>
					</TableRow>
				{/each}
			</TableBody>
		</Table>
	</div>
</Card>

<style>
	h2 {
		font-size: 20px;
		line-height: 28px;
		font-weight: 600;
		margin: 0;
	}
	.table-window {
		max-width: 100%;
		overflow-x: auto;
	}
	.table-window :global(table) {
		min-width: 510px;
		width: 100%;
	}
	.customer,
	.assignees {
		display: flex;
		align-items: center;
		gap: 4px;
	}
	.customer {
		gap: 8px;
	}
	.customer span {
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 130px;
		white-space: nowrap;
	}
	time,
	.number {
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	small {
		color: var(--fs-system-success);
		font-size: 10px;
	}
</style>
