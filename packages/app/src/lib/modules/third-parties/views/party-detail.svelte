<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import ArrowDownloadRegular from 'fluentui-icons-svelte/ArrowDownloadRegular.svelte';
	import DeleteRegular from 'fluentui-icons-svelte/DeleteRegular.svelte';
	import EditRegular from 'fluentui-icons-svelte/EditRegular.svelte';
	import FolderOpenRegular from 'fluentui-icons-svelte/FolderOpenRegular.svelte';
	import PaymentRegular from 'fluentui-icons-svelte/PaymentRegular.svelte';
	import PeopleTeamRegular from 'fluentui-icons-svelte/PeopleTeamRegular.svelte';
	import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
	import SettingsRegular from 'fluentui-icons-svelte/SettingsRegular.svelte';
	import {
		Badge,
		Breadcrumb,
		BreadcrumbButton,
		BreadcrumbDivider,
		BreadcrumbItem,
		Button,
		Card,
		Dialog,
		DialogActions,
		DialogContent,
		DialogTitle,
		DialogSurface,
		Divider,
		Expander,
		FileUploader,
		ProgressBar,
		Table,
		TableBody,
		TableCell,
		TableHeader,
		TableHeaderCell,
		TableRow,
		TabView,
		TabViewTab,
		Tag,
		TagGroup,
		ToggleSwitch,
		type FileUploaderFile
	} from 'fluentui-svelte';
	import type { Snippet } from 'svelte';
	import {
		accountTypes,
		banks,
		contactRoles,
		countries,
		currencies,
		legalTypes,
		optionLabel,
		owners,
		partyAttachmentMaxSize,
		partyDocumentTypes,
		partyTypes,
		paymentPlans,
		statuses
	} from '../data/options.js';
	import { getPartyProfile } from '../data/party-profile.js';
	import type {
		PartyContact,
		PartyPayment,
		PartyProfile,
		PartyProject,
		PartyRecord
	} from '../types/party.js';
	import PartyAvatar from '../ui/party-avatar.svelte';
	import PartyContactDialog from '../ui/party-contact-dialog.svelte';
	import PartyField from '../ui/party-field.svelte';

	const id = $props.id();
	const panelId = id + '-panel';
	const dateFormat = $derived(
		new Intl.DateTimeFormat(getLocale(), { dateStyle: 'short', timeZone: 'UTC' })
	);
	const sizeFormat = $derived(new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 1 }));
	const tabs = [
		{ value: 'info', label: m.party_info, icon: PersonRegular },
		{ value: 'contacts', label: m.party_contacts, icon: PeopleTeamRegular },
		{ value: 'payments', label: m.party_payment_methods, icon: PaymentRegular },
		{ value: 'documents', label: m.nav_documents, icon: FolderOpenRegular },
		{ value: 'projects', label: m.party_projects, icon: FolderOpenRegular },
		{ value: 'settings', label: m.party_preferences, icon: SettingsRegular }
	];
	const notificationFields = [
		{ key: 'email', label: m.party_send_email },
		{ key: 'sms', label: m.party_send_sms },
		{ key: 'whatsapp', label: m.party_send_whatsapp },
		{ key: 'telegram', label: m.party_send_telegram }
	] as const;

	let {
		record,
		records,
		onChange,
		onBack
	}: {
		record: PartyRecord;
		records: PartyRecord[];
		onChange: (records: PartyRecord[]) => void;
		onBack: () => void;
	} = $props();

	let activeTab = $state('info');
	let editor = $state<
		'info' | 'payment' | 'project' | 'documents' | 'remove' | 'delete' | 'merge'
	>();
	let info = $state({
		name: '',
		nature: '',
		type: '',
		legalType: '',
		status: '',
		country: '',
		currency: '',
		address: '',
		privateNote: ''
	});
	let payment = $state<PartyPayment>({
		id: '',
		bank: '',
		type: '',
		number: '',
		swift: '',
		email: ''
	});
	let project = $state({
		id: '',
		name: '',
		progress: '0',
		total: '100',
		supervisor: '',
		start: '',
		due: ''
	});
	let selectedFiles = $state<FileUploaderFile[]>([]);
	let contactEditor = $state<PartyContact | null | undefined>(undefined);
	let removal = $state<{ name: string; run: () => void }>();
	let mergeTarget = $state('');

	const profile = $derived(getPartyProfile(record));
	const mergeOptions = $derived(
		records
			.filter((party) => party.id !== record.id)
			.map((party) => ({
				value: party.id,
				label: () => party.name
			}))
	);
	const editorTitle = $derived(
		editor === 'info'
			? m.party_edit()
			: editor === 'payment'
				? m.party_add_payment()
				: editor === 'project'
					? m.party_add_project()
					: editor === 'documents'
						? m.party_add_documents()
						: editor === 'merge'
							? m.party_merge()
							: editor === 'delete'
								? m.party_delete()
								: m.party_remove()
	);
	const projectInvalid = $derived(
		Number(project.progress) < 0 ||
			Number(project.total) <= 0 ||
			Number(project.progress) > Number(project.total) ||
			Boolean(project.start && project.due && project.start > project.due)
	);

	function upsert<T extends { id: string }>(items: T[], additions: T[]) {
		const next = new Map(items.map((item) => [item.id, item]));
		for (const item of additions) next.set(item.id, item);
		return [...next.values()];
	}

	function saveProfile(changes: Partial<PartyProfile>, summary: Partial<PartyRecord> = {}) {
		const next = {
			...record,
			...summary,
			profile: { ...profile, ...changes },
			updatedAt: Date.now()
		};
		onChange(records.map((party) => (party.id === record.id ? next : party)));
	}

	function editInfo() {
		const { name, type, legalType, status } = record;
		const { nature, country, currency, address, privateNote } = profile;
		info = { name, type, legalType, status, nature, country, currency, address, privateNote };
		editor = 'info';
	}

	function editPayment(item?: PartyPayment) {
		payment = item
			? { ...item }
			: { id: crypto.randomUUID(), bank: '', type: 'checking', number: '', swift: '', email: '' };
		editor = 'payment';
	}

	function editProject(item?: PartyProject) {
		project = item
			? { ...item, progress: String(item.progress), total: String(item.total) }
			: {
					id: crypto.randomUUID(),
					name: '',
					progress: '0',
					total: '100',
					supervisor: record.owner,
					start: '',
					due: ''
				};
		editor = 'project';
	}

	function askRemoval(name: string, run: () => void) {
		removal = { name, run };
		editor = 'remove';
	}

	function mergeRecords() {
		const target = records.find((party) => party.id === mergeTarget && party.id !== record.id);
		if (!target) return;

		const destination = getPartyProfile(target);
		const merged = {
			...destination,
			contacts: upsert(destination.contacts, profile.contacts),
			payments: upsert(destination.payments, profile.payments),
			documents: upsert(destination.documents, profile.documents),
			projects: upsert(destination.projects, profile.projects)
		};
		onChange(
			records
				.filter((party) => party.id !== record.id)
				.map((party) =>
					party.id === target.id ? { ...party, profile: merged, updatedAt: Date.now() } : party
				)
		);
		onBack();
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();

		switch (editor) {
			case 'info': {
				const { name, type, legalType, status, ...fields } = info;
				if (!name.trim()) return;
				saveProfile(fields, { name: name.trim(), type, legalType, status });
				break;
			}
			case 'payment':
				saveProfile({ payments: upsert(profile.payments, [{ ...payment }]) });
				break;
			case 'project':
				if (projectInvalid) return;
				saveProfile({
					projects: upsert(profile.projects, [
						{ ...project, progress: Number(project.progress), total: Number(project.total) }
					])
				});
				break;
			case 'documents':
				saveProfile({
					documents: [
						...profile.documents,
						...selectedFiles.map((file) => ({
							id: crypto.randomUUID(),
							name: file.name,
							size: file.size,
							date: Date.now(),
							owner: record.owner,
							file
						}))
					]
				});
				break;
			case 'remove':
				removal?.run();
				break;
			case 'delete':
				onChange(records.filter((party) => party.id !== record.id));
				onBack();
				break;
			case 'merge':
				mergeRecords();
				break;
		}

		editor = undefined;
	}

	function download(file: File) {
		const href = URL.createObjectURL(file);
		const link = document.createElement('a');
		link.href = href;
		link.download = file.name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(href), 0);
	}

	function displayDate(date: string) {
		return date ? dateFormat.format(new Date(date)) : '—';
	}
</script>

{#snippet statusBadge()}
	<Badge
		size={18}
		appearance="tint"
		shape="rounded"
		color={record.status === 'active' ? 'success' : 'critical'}
	>
		{optionLabel(statuses, record.status)}
	</Badge>
{/snippet}

{#snippet property(label: string, value?: string, content?: Snippet)}
	<div class="property">
		<dt>{label}</dt>
		<dd>
			{#if content}{@render content()}{:else}{value || '—'}{/if}
		</dd>
	</div>
{/snippet}

{#snippet table(columns: string[], count: number, rows: Snippet)}
	<div class="table-window">
		<Table size="small" aria-labelledby={id + '-' + activeTab}>
			<TableHeader>
				<TableRow>
					{#each [...columns, m.party_actions()] as column (column)}
						<TableHeaderCell>{column}</TableHeaderCell>
					{/each}
				</TableRow>
			</TableHeader>
			<TableBody>
				{#if count}
					{@render rows()}
				{:else}
					<TableRow>
						<TableCell colspan={columns.length + 1}>{m.party_empty_section()}</TableCell>
					</TableRow>
				{/if}
			</TableBody>
		</Table>
	</div>
{/snippet}

{#snippet actions(name: string, remove: () => void, edit?: () => void, file?: File)}
	<div class="row-actions">
		{#if edit}
			<Button appearance="subtle" aria-label={m.party_edit_item({ name })} onclick={edit}>
				<EditRegular width="1em" aria-hidden="true" />
			</Button>
		{/if}
		{#if file}
			<Button
				appearance="subtle"
				aria-label={m.party_download_file({ name })}
				onclick={() => download(file)}
			>
				<ArrowDownloadRegular width="1em" aria-hidden="true" />
			</Button>
		{/if}
		<Button
			appearance="subtle"
			aria-label={m.party_remove_item({ name })}
			onclick={() => askRemoval(name, remove)}
		>
			<DeleteRegular width="1em" aria-hidden="true" />
		</Button>
	</div>
{/snippet}

<section class="party-detail" aria-label={m.party_view_edit()}>
	<Breadcrumb size="small" aria-label={m.nav_parties()}>
		<BreadcrumbItem>
			<BreadcrumbButton onclick={onBack}>{m.nav_parties()}</BreadcrumbButton>
		</BreadcrumbItem>
		<BreadcrumbItem><BreadcrumbDivider /></BreadcrumbItem>
		<BreadcrumbItem>
			<BreadcrumbButton current>{m.party_view_edit()}</BreadcrumbButton>
		</BreadcrumbItem>
	</Breadcrumb>

	<div class="workspace">
		<TabView
			bind:activeTab
			tabWidthMode="size-to-content"
			listAttributes={{ class: 'party-tab-list', 'aria-label': m.party_detail_tabs() }}
		>
			{#each tabs as tab (tab.value)}
				<TabViewTab
					id={id + '-' + tab.value}
					value={tab.value}
					icon={tab.icon}
					aria-controls={panelId}
				>
					{tab.label()}
				</TabViewTab>
			{/each}
		</TabView>
		<Card orientation="vertical" class="party-detail-card">
			<div
				class="panel"
				id={panelId}
				role="tabpanel"
				aria-labelledby={id + '-' + activeTab}
				tabindex="0"
			>
				<header class="summary">
					<PartyAvatar name="" file={record.logo} size={76} />
					<div class="identity">
						<h1>{record.name}</h1>
						<dl>
							{@render property(m.party_code(), record.identifier)}
							{@render property(m.party_type(), optionLabel(partyTypes, record.type))}
							{@render property(
								m.party_nature(),
								profile.nature || optionLabel(legalTypes, record.legalType)
							)}
							{@render property(m.party_status(), undefined, statusBadge)}
						</dl>
					</div>
					{#if activeTab === 'info'}
						<div class="edit">
							<Button appearance="accent" onclick={editInfo}>
								<EditRegular width="1em" aria-hidden="true" />
								{m.party_edit()}
							</Button>
						</div>
					{/if}
				</header>
				<Divider />

				{#if activeTab === 'info'}
					<div class="columns">
						<dl class="properties">
							{@render property(m.party_type(), optionLabel(partyTypes, record.type))}
							{@render property(
								m.party_nature(),
								profile.nature || optionLabel(legalTypes, record.legalType)
							)}
							{@render property(m.party_created_date(), dateFormat.format(profile.createdAt))}
							{@render property(m.party_status(), undefined, statusBadge)}
							{@render property(
								m.party_payment_methods(),
								optionLabel(paymentPlans, profile.preferences.paymentPlan)
							)}
							{@render property(m.party_discounts(), '—')}
						</dl>
						<dl class="properties">
							{@render property(m.party_code(), record.identifier)}
							{@render property(m.party_currency(), optionLabel(currencies, profile.currency))}
							{@render property(m.party_address(), profile.address)}
							{@render property(m.party_country_origin(), optionLabel(countries, profile.country))}
							{#snippet tags()}
								{#if profile.categories.length}
									<TagGroup aria-label={m.party_categories()}>
										{#each profile.categories as category (category)}
											<Tag>{category}</Tag>
										{/each}
									</TagGroup>
								{:else}
									—
								{/if}
							{/snippet}
							{@render property(m.party_categories(), undefined, tags)}
							{@render property(m.party_private_note(), profile.privateNote)}
						</dl>
					</div>
				{:else if activeTab === 'contacts'}
					{#snippet rows()}
						{#each profile.contacts as contact (contact.id)}
							<TableRow>
								<TableCell>{record.name}</TableCell>
								<TableCell>{contact.name}</TableCell>
								<TableCell>{optionLabel(contactRoles, contact.role)}</TableCell>
								<TableCell>{contact.phone}</TableCell>
								<TableCell>{contact.email}</TableCell>
								<TableCell>
									{@render actions(
										contact.name,
										() =>
											saveProfile({
												contacts: profile.contacts.filter(({ id }) => id !== contact.id)
											}),
										() => (contactEditor = contact)
									)}
								</TableCell>
							</TableRow>
						{/each}
					{/snippet}
					{@render table(
						[
							m.nav_parties(),
							m.party_contact_name(),
							m.party_contact_role(),
							m.party_phone(),
							m.party_email()
						],
						profile.contacts.length,
						rows
					)}
					<div class="footer-actions">
						<Button appearance="accent" onclick={() => (contactEditor = null)}>
							{m.party_add_contact()}
						</Button>
					</div>
				{:else if activeTab === 'payments'}
					{#snippet rows()}
						{#each profile.payments as item (item.id)}
							<TableRow>
								<TableCell>{optionLabel(banks, item.bank)}</TableCell>
								<TableCell>{optionLabel(accountTypes, item.type)}</TableCell>
								<TableCell>{item.number}</TableCell>
								<TableCell>{item.swift || '—'}</TableCell>
								<TableCell>{item.email || '—'}</TableCell>
								<TableCell>
									{@render actions(
										item.number,
										() =>
											saveProfile({
												payments: profile.payments.filter(({ id }) => id !== item.id)
											}),
										() => editPayment(item)
									)}
								</TableCell>
							</TableRow>
						{/each}
					{/snippet}
					{@render table(
						[
							m.party_bank(),
							m.party_account_type(),
							m.party_account_number(),
							m.party_swift(),
							m.party_email()
						],
						profile.payments.length,
						rows
					)}
					<div class="footer-actions">
						<Button appearance="accent" onclick={() => editPayment()}>
							{m.party_add_payment()}
						</Button>
					</div>
				{:else if activeTab === 'documents'}
					{#snippet rows()}
						{#each profile.documents as document (document.id)}
							<TableRow>
								<TableCell>{document.name}</TableCell>
								<TableCell>{sizeFormat.format(document.size / 1_000_000)} MB</TableCell>
								<TableCell>{optionLabel(owners, document.owner)}</TableCell>
								<TableCell>{dateFormat.format(document.date)}</TableCell>
								<TableCell>
									{@render actions(
										document.name,
										() =>
											saveProfile({
												documents: profile.documents.filter(({ id }) => id !== document.id)
											}),
										undefined,
										document.file
									)}
								</TableCell>
							</TableRow>
						{/each}
					{/snippet}
					{@render table(
						[m.party_file_name(), m.party_file_size(), m.party_uploaded_by(), m.party_date()],
						profile.documents.length,
						rows
					)}
					<div class="footer-actions">
						<Button
							appearance="accent"
							onclick={() => {
								selectedFiles = [];
								editor = 'documents';
							}}
						>
							{m.party_add_documents()}
						</Button>
					</div>
				{:else if activeTab === 'projects'}
					{#snippet rows()}
						{#each profile.projects as item (item.id)}
							<TableRow>
								<TableCell>{item.name}</TableCell>
								<TableCell>
									<div class="progress">
										<span>{item.progress}/{item.total}</span>
										<ProgressBar value={item.progress} max={item.total} aria-label={item.name} />
									</div>
								</TableCell>
								<TableCell>{optionLabel(owners, item.supervisor) || '—'}</TableCell>
								<TableCell>{displayDate(item.start)} / {displayDate(item.due)}</TableCell>
								<TableCell>
									{@render actions(
										item.name,
										() =>
											saveProfile({
												projects: profile.projects.filter(({ id }) => id !== item.id)
											}),
										() => editProject(item)
									)}
								</TableCell>
							</TableRow>
						{/each}
					{/snippet}
					{@render table(
						[m.party_project(), m.party_progress(), m.party_supervisor(), m.party_project_dates()],
						profile.projects.length,
						rows
					)}
					<div class="footer-actions">
						<Button appearance="accent" onclick={() => editProject()}>
							{m.party_add_project()}
						</Button>
					</div>
				{:else}
					<div class="columns settings">
						<Expander expanded justify header={m.party_general()} Icon={SettingsRegular}>
							<div class="settings-body">
								<PartyField
									label={m.party_default_payment()}
									options={paymentPlans}
									value={profile.preferences.paymentPlan}
									onchange={(paymentPlan) =>
										saveProfile({ preferences: { ...profile.preferences, paymentPlan } })}
								/>
								<ToggleSwitch
									label={m.party_tax_exempt()}
									bind:checked={
										() => profile.preferences.taxExempt,
										(taxExempt) =>
											saveProfile({
												preferences: { ...profile.preferences, taxExempt: Boolean(taxExempt) }
											})
									}
								/>
							</div>
						</Expander>
						<Expander
							expanded
							justify
							header={m.party_notifications()}
							description={m.party_notifications_hint()}
							Icon={SettingsRegular}
						>
							<div class="settings-body">
								{#each notificationFields as field (field.key)}
									<ToggleSwitch
										label={field.label()}
										bind:checked={
											() => profile.preferences[field.key],
											(checked) =>
												saveProfile({
													preferences: { ...profile.preferences, [field.key]: Boolean(checked) }
												})
										}
									/>
								{/each}
							</div>
						</Expander>
						<div class="wide">
							<Expander expanded justify header={m.party_danger_zone()} Icon={SettingsRegular}>
								<div class="settings-body danger-actions">
									<Button
										disabled={!mergeOptions.length}
										onclick={() => {
											mergeTarget = '';
											editor = 'merge';
										}}
									>
										{m.party_merge()}
									</Button>
									<Button class="critical" appearance="accent" onclick={() => (editor = 'delete')}>
										{m.party_delete()}
									</Button>
								</div>
							</Expander>
						</div>
					</div>
				{/if}
			</div>
		</Card>
	</div>

	<footer><span>{m.demo_data()}</span><span>Matrix ERP</span></footer>
</section>

{#if contactEditor !== undefined}
	<PartyContactDialog
		partyName={record.name}
		contact={contactEditor}
		onSave={(contacts) => {
			saveProfile({ contacts: upsert(profile.contacts, contacts) });
			contactEditor = undefined;
		}}
		onClose={() => (contactEditor = undefined)}
	/>
{/if}

{#if editor}
	<Dialog
		open
		onOpenChange={(open) => {
			if (!open) editor = undefined;
		}}
	>
		<DialogSurface class="party-detail-editor">
			<DialogTitle as="h2">{editorTitle}</DialogTitle>
			<form onsubmit={submit}>
				<DialogContent>
					{#if editor === 'info'}
						<div class="editor-fields">
							<PartyField label={m.party_name()} bind:value={info.name} required />
							<PartyField label={m.party_nature()} bind:value={info.nature} />
							<PartyField
								label={m.party_type()}
								options={partyTypes}
								bind:value={info.type}
								required
							/>
							<PartyField
								label={m.party_legal_type()}
								options={legalTypes}
								bind:value={info.legalType}
								required
							/>
							<PartyField
								label={m.party_status()}
								options={statuses}
								bind:value={info.status}
								required
							/>
							<PartyField
								label={m.party_country_origin()}
								options={countries}
								bind:value={info.country}
							/>
							<PartyField
								label={m.party_currency()}
								options={currencies}
								bind:value={info.currency}
							/>
							<PartyField label={m.party_address()} bind:value={info.address} />
							<div class="wide">
								<PartyField
									label={m.party_private_note()}
									bind:value={info.privateNote}
									multiline
								/>
							</div>
						</div>
					{:else if editor === 'payment'}
						<div class="editor-fields">
							<PartyField label={m.party_bank()} bind:value={payment.bank} required />
							<PartyField
								label={m.party_account_type()}
								options={accountTypes}
								bind:value={payment.type}
								required
							/>
							<PartyField label={m.party_account_number()} bind:value={payment.number} required />
							<PartyField label={m.party_swift()} bind:value={payment.swift} />
							<PartyField label={m.party_email()} type="email" bind:value={payment.email} />
						</div>
					{:else if editor === 'project'}
						<div class="editor-fields">
							<PartyField label={m.party_project()} bind:value={project.name} required />
							<PartyField
								label={m.party_supervisor()}
								options={owners}
								bind:value={project.supervisor}
							/>
							<PartyField
								label={m.party_progress()}
								type="number"
								bind:value={project.progress}
								required
							/>
							<PartyField
								label={m.party_progress_total()}
								type="number"
								bind:value={project.total}
								required
							/>
							<PartyField label={m.party_start_date()} type="date" bind:value={project.start} />
							<PartyField label={m.party_due_date()} type="date" bind:value={project.due} />
						</div>
						{#if projectInvalid}<p role="status">{m.party_review()}</p>{/if}
					{:else if editor === 'documents'}
						<FileUploader
							multiple
							bind:files={selectedFiles}
							accept={partyDocumentTypes}
							maxFileSize={partyAttachmentMaxSize}
							description={m.party_file_formats()}
							aria-label={m.nav_documents()}
							labels={{
								dropTitle: () => m.party_drop_files(),
								dropActive: m.party_drop_active(),
								browse: m.party_browse(),
								files: m.nav_documents(),
								remove: (name) => m.party_remove_file({ name }),
								wrongType: () => m.party_file_error(),
								tooLarge: () => m.party_file_error(),
								dismiss: m.party_close()
							}}
						/>
					{:else if editor === 'remove' && removal}
						<p>{m.party_remove_item_confirm({ name: removal.name })}</p>
					{:else if editor === 'delete'}
						<p>{m.party_delete_confirm({ name: record.name })}</p>
					{:else if editor === 'merge'}
						<p>{m.party_merge_confirm({ name: record.name })}</p>
						<PartyField
							label={m.party_merge_target()}
							options={mergeOptions}
							bind:value={mergeTarget}
							required
						/>
					{/if}
				</DialogContent>
				<DialogActions fluid>
					<Button
						type="submit"
						appearance="accent"
						disabled={(editor === 'documents' && !selectedFiles.length) ||
							(editor === 'merge' && !mergeTarget) ||
							(editor === 'project' && projectInvalid)}
						class={editor === 'delete' || editor === 'remove' ? 'critical' : undefined}
					>
						{editor === 'delete'
							? m.party_delete()
							: editor === 'merge'
								? m.party_merge()
								: editor === 'remove'
									? m.party_remove()
									: m.party_save()}
					</Button>
					<Button type="button" onclick={() => (editor = undefined)}>{m.party_cancel()}</Button>
				</DialogActions>
			</form>
		</DialogSurface>
	</Dialog>
{/if}

<style>
	.party-detail {
		display: grid;
		grid-template-rows: auto 1fr auto;
		gap: 14px;
		min-height: 100%;
		min-width: 0;
		padding: 12px 0 0;
	}
	.workspace {
		min-width: 0;
	}
	.workspace :global(.party-tab-list) {
		/* Keep the active tab's foot visible where the strip meets the card. */
		overflow-x: auto;
		padding-block-end: 2px;
		margin-block-end: -2px;
	}
	.party-detail :global(.party-detail-card) {
		min-width: 0;
		padding: 18px;
	}
	.panel {
		display: grid;
		gap: 16px;
		min-width: 0;
	}
	.summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
		min-width: 0;
	}
	.identity {
		flex: 1;
		min-width: min(100%, 12rem);
	}
	h1 {
		margin: 0 0 6px;
		font-size: 22px;
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	dl {
		margin: 0;
	}
	.property {
		display: grid;
		grid-template-columns: minmax(8rem, 1fr) minmax(0, 2fr);
		align-items: baseline;
		gap: 12px;
	}
	.property dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.identity .property {
		grid-template-columns: auto 1fr;
		gap: 8px;
	}
	.identity dt {
		font-weight: 600;
	}
	.edit {
		align-self: flex-start;
	}
	.columns,
	.editor-fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px 24px;
		align-items: start;
	}
	.properties .property {
		padding-block: 8px;
		border-block-end: 1px solid var(--fs-control-stroke-default);
	}
	.properties dt {
		color: var(--fs-text-secondary);
	}
	.properties dd {
		text-align: end;
	}
	.properties dd :global(.fs-tag-group) {
		justify-content: flex-end;
		flex-wrap: wrap;
	}
	.table-window {
		overflow-x: auto;
	}
	.table-window :global(table) {
		width: 100%;
		min-width: 42rem;
	}
	.row-actions,
	.footer-actions,
	.progress,
	.danger-actions {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.footer-actions {
		justify-content: flex-end;
	}
	.progress {
		min-width: 10rem;
		gap: 10px;
	}
	.progress :global(svg) {
		flex: 1;
		min-width: 4rem;
	}
	.settings-body {
		display: grid;
		gap: 10px;
		padding: 12px;
	}
	.danger-actions {
		display: flex;
		flex-wrap: wrap;
	}
	.wide {
		grid-column: 1 / -1;
	}
	:global(.critical.fs-button) {
		--fs-accent-fill-default: var(--fs-system-critical);
	}
	footer {
		display: flex;
		justify-content: space-between;
		padding-block: 8px;
		color: var(--fs-text-secondary);
		font-size: 12px;
	}
	:global(dialog.fs-dialog.party-detail-editor) {
		width: min(35rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
	}
	form {
		display: flex;
		flex-direction: column;
		min-height: 0;
	}
	@media (max-width: 740px) {
		.columns,
		.editor-fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
