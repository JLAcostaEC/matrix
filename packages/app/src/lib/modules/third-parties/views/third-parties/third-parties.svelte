<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import TrendCard from '#modules/dashboard/ui/trend-card/trend-card.svelte';
	import StatsCard from '#shared/composables/stats-card/stats-card.svelte';
	import Avatar from '#shared/ui/avatar/avatar.svelte';
	import DocumentRegular from 'fluentui-icons-svelte/DocumentRegular.svelte';
	import PeopleTeamRegular from 'fluentui-icons-svelte/PeopleTeamRegular.svelte';
	import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
	import {
		Badge,
		Button,
		Card,
		DropdownSelect,
		DropdownSelectOption,
		Table,
		TableBody,
		TableCell,
		TableHeader,
		TableHeaderCell,
		TableRow
	} from 'fluentui-svelte';
	import { legalTypes, optionLabel, owners, partyTypes, statuses } from '../../data/options.js';
	import { partyTrends, quoteMetrics } from '../../data/summary.js';
	import type { PartyRecord } from '../../types/party.js';
	import NewPartyDialog from '../../ui/new-party-dialog/new-party-dialog.svelte';
	import PartyDetail from '../party-detail/party-detail.svelte';
	import type { ThirdPartiesProps } from './types.js';

	const pageSizes = [10, 25, 50];
	const id = $props.id();
	let { records = $bindable() }: ThirdPartiesProps = $props();
	let pageSize = $state('50');
	let page = $state(1);
	let created = $state(false);
	let selectedPartyId = $state<string>();

	const dateFormatter = $derived(new Intl.DateTimeFormat(getLocale(), { dateStyle: 'short' }));
	const selectedParty = $derived(records.find((party) => party.id === selectedPartyId));

	const metrics = $derived([
		{
			label: m.active_customers,
			total: records.filter(({ type, status }) => type === 'customer' && status === 'active')
				.length,
			icon: PersonRegular,
			tone: 'success'
		},
		{
			label: m.party_inactive_customers,
			total: records.filter(({ type, status }) => type === 'customer' && status === 'inactive')
				.length,
			icon: PersonRegular,
			tone: 'critical'
		},
		...quoteMetrics.map((metric) => ({ ...metric, icon: DocumentRegular })),
		{
			label: m.party_suppliers,
			total: records.filter(({ type }) => type === 'supplier').length,
			icon: PeopleTeamRegular,
			tone: 'attention'
		}
	]);
	const sorted = $derived(records.toSorted((a, b) => b.updatedAt - a.updatedAt));
	const pageCount = $derived(Math.max(1, Math.ceil(sorted.length / Number(pageSize))));
	const currentPage = $derived(Math.min(page, pageCount));
	const visible = $derived(
		sorted.slice((currentPage - 1) * Number(pageSize), currentPage * Number(pageSize))
	);

	$effect(() => {
		void pageSize;
		page = 1;
	});

	function register(record: PartyRecord) {
		records = [record, ...records];
		page = 1;
		created = true;
	}
</script>

{#snippet partyTable(rows: readonly PartyRecord[], headingId: string, recent = false)}
	<div class="table-window">
		<Table aria-labelledby={headingId}>
			<TableHeader>
				<TableRow>
					<TableHeaderCell>{m.party_name()}</TableHeaderCell>
					{#if !recent}<TableHeaderCell>{m.party_code()}</TableHeaderCell>{/if}
					<TableHeaderCell>{m.party_type()}</TableHeaderCell>
					{#if !recent}<TableHeaderCell>{m.party_legal_type()}</TableHeaderCell>{/if}
					<TableHeaderCell>{m.party_status()}</TableHeaderCell>
					<TableHeaderCell>{recent ? m.party_date() : m.party_owner()}</TableHeaderCell>
				</TableRow>
			</TableHeader>
			<TableBody>
				{#each rows as party (party.id)}
					<TableRow>
						<TableCell onclick={() => (selectedPartyId = party.id)}>
							<div class="identity">
								<Avatar name={party.name} file={party.logo} size={24} decorative />
								{party.name}
							</div>
						</TableCell>
						{#if !recent}<TableCell>{party.identifier}</TableCell>{/if}
						<TableCell>{optionLabel(partyTypes, party.type)}</TableCell>
						{#if !recent}<TableCell>{optionLabel(legalTypes, party.legalType)}</TableCell>{/if}
						<TableCell>
							<Badge
								size={18}
								shape="rounded"
								appearance="tint"
								color={party.status === 'active' ? 'success' : 'critical'}
							>
								{optionLabel(statuses, party.status)}
							</Badge>
						</TableCell>
						<TableCell>
							{#if recent}
								<time datetime={new Date(party.updatedAt).toISOString()}>
									{dateFormatter.format(party.updatedAt)}
								</time>
							{:else}
								{@const owner = optionLabel(owners, party.owner)}
								<div class="identity">
									<Avatar name={owner} size={22} decorative />
									<span>{owner}</span>
								</div>
							{/if}
						</TableCell>
					</TableRow>
				{:else}
					<TableRow>
						<TableCell colspan={recent ? 4 : 6}>{m.party_no_records()}</TableCell>
					</TableRow>
				{/each}
			</TableBody>
		</Table>
	</div>
{/snippet}

{#if selectedParty}
	<main class="detail" data-ssgoi-transition="/app/third-party-detail">
		{#key selectedParty.id}
			<PartyDetail
				record={selectedParty}
				{records}
				onChange={(next) => (records = next)}
				onBack={() => (selectedPartyId = undefined)}
			/>
		{/key}
	</main>
{:else}
	<main class="parties" data-ssgoi-transition="/app/third-parties">
		<header class="page-header"><h1>{m.nav_parties()}</h1></header>
		<section class="metrics" aria-label={m.key_metrics()}>
			{#each metrics as metric (metric.label)}
				{#snippet image()}
					<span class="metric-icon" data-tone={metric.tone} aria-hidden="true">
						<metric.icon width="1.25rem" />
					</span>
				{/snippet}
				<StatsCard
					cardAttributes={{ class: 'party-metric' }}
					title={metric.label()}
					description={String(metric.total)}
					boldDescription
					numeric
					{image}
				/>
			{/each}
		</section>

		<div class="activity">
			<TrendCard title={m.party_activity()} hint={m.party_activity_hint()} trends={partyTrends} />
			<Card as="section" orientation="vertical" class="dashboard-card recent-card">
				<h2 id={`${id}-recent`}>{m.party_recent()}</h2>
				{@render partyTable(sorted.slice(0, 5), `${id}-recent`, true)}
			</Card>
		</div>

		<section class="records" aria-labelledby={`${id}-records`}>
			<header class="records-header">
				<h2 id={`${id}-records`}>{m.party_records()}</h2>
				<div class="records-actions">
					<DropdownSelect
						aria-label={m.party_rows_per_page()}
						bind:value={() => pageSize, (value) => (pageSize = String(value))}
					>
						{#each pageSizes as size (size)}
							<DropdownSelectOption value={String(size)}>{size}</DropdownSelectOption>
						{/each}
					</DropdownSelect>
					<NewPartyDialog onRegister={register} />
				</div>
			</header>
			{#if created}<p class="success" role="status">{m.party_created()}</p>{/if}
			<Card orientation="vertical" class="dashboard-card records-card">
				{@render partyTable(visible, `${id}-records`)}
				{#if pageCount > 1}
					<div class="pagination">
						<Button disabled={currentPage === 1} onclick={() => (page = currentPage - 1)}>
							{m.party_previous_page()}
						</Button>
						<span>{m.party_page({ page: currentPage, total: pageCount })}</span>
						<Button disabled={currentPage === pageCount} onclick={() => (page = currentPage + 1)}>
							{m.party_next_page()}
						</Button>
					</div>
				{/if}
			</Card>
		</section>

		<footer><span>{m.demo_data()}</span><span>Matrix ERP</span></footer>
	</main>
{/if}

<style>
	.detail {
		min-height: 100%;
		padding-inline: 16px;
	}
	.parties {
		display: grid;
		grid-template-rows: auto auto auto 1fr auto;
		min-height: 100%;
		padding-inline: 16px;
		gap: 16px;
	}
	.page-header,
	.records-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 60px;
		gap: 12px;
		border-block-end: 1px solid var(--fs-control-stroke-default);
	}
	h1,
	h2 {
		margin: 0;
		font-weight: 600;
	}
	h1 {
		font-size: 28px;
		line-height: 36px;
	}
	h2 {
		font-size: 20px;
		line-height: 28px;
	}
	.metrics,
	.activity,
	.records {
		display: grid;
		gap: 12px;
		min-width: 0;
	}
	.metrics {
		grid-template-columns: repeat(6, minmax(0, 1fr));
	}
	.activity {
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.6fr);
	}
	.records {
		align-content: start;
	}
	.parties :global(.dashboard-card) {
		min-width: 0;
		padding: 16px;
		gap: 12px;
	}
	.parties :global(.party-metric) {
		min-width: 0;
		min-height: 76px;
		padding: 8px;
	}
	.metric-icon {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 4px;
		color: var(--metric-tint);
		background: color-mix(in srgb, var(--metric-tint) 14%, transparent);
		--metric-tint: var(--fs-accent-text-primary);
	}
	[data-tone='success'] {
		--metric-tint: var(--fs-system-success);
	}
	[data-tone='critical'] {
		--metric-tint: var(--fs-system-critical);
	}
	.table-window {
		width: 100%;
		overflow-x: auto;
	}
	.table-window :global(table) {
		min-width: 450px;
		width: 100%;
	}
	.identity,
	.records-actions,
	.pagination {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.records-actions,
	.pagination {
		flex-wrap: wrap;
		justify-content: flex-end;
	}
	.success {
		margin: 0;
		color: var(--fs-system-success);
	}
	footer {
		display: flex;
		justify-content: space-between;
		padding-block: 8px;
		color: var(--fs-text-secondary);
		font-size: 12px;
	}
	@media (max-width: 1200px) {
		.metrics {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (max-width: 880px) {
		.activity {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 560px) {
		.metrics {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.records-header {
			flex-wrap: wrap;
			padding-block: 8px;
		}
	}
</style>
