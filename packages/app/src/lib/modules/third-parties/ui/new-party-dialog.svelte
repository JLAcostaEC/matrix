<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import DismissRegular from 'fluentui-icons-svelte/DismissRegular.svelte';
	import PersonAddRegular from 'fluentui-icons-svelte/PersonAddRegular.svelte';
	import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
	import {
		Button,
		Dialog,
		DialogActions,
		DialogContent,
		DialogSurface,
		DialogTitle,
		DialogTrigger,
		Expander,
		FileUploader,
		type FileUploaderFile
	} from 'fluentui-svelte';
	import { tick, type Snippet } from 'svelte';
	import { defaults, superForm } from 'sveltekit-superforms';
	import { zod, zodClient } from 'sveltekit-superforms/adapters/zod4';
	import {
		accountTypes,
		banks,
		countries,
		currencies,
		identifiers,
		legalTypes,
		optionLabel,
		owners,
		partyAttachmentMaxSize,
		partyDocumentTypes,
		partyTypes,
		statuses
	} from '../data/options.js';
	import { emptyAccount, partySchema } from '../data/party-schema.js';
	import type { PartyRecord } from '../types/party.js';
	import PartyAvatar from './party-avatar.svelte';
	import PartyField from './party-field.svelte';

	const logoTypes = '.png,.jpg,.jpeg,.webp';
	const uploaderLabels = {
		dropActive: m.party_drop_active(),
		browse: m.party_browse(),
		dismiss: m.party_close(),
		wrongType: () => m.party_file_error(),
		tooLarge: () => m.party_file_error()
	};
	const socialFields = [
		{ key: 'telegram', label: m.party_telegram },
		{ key: 'facebook', label: m.party_facebook },
		{ key: 'instagram', label: m.party_instagram },
		{ key: 'linkedin', label: m.party_linkedin },
		{ key: 'youtube', label: m.party_youtube }
	] as const;

	let { onRegister }: { onRegister: (party: PartyRecord) => void } = $props();
	let dialog = $state<ReturnType<typeof Dialog>>();
	let open = $state<boolean | null>(null);
	let formElement = $state<HTMLFormElement>();
	let logoFiles = $state<FileUploaderFile[]>([]);
	let documents = $state<FileUploaderFile[]>([]);
	let invalidSubmission = $state(false);

	const { form, errors, enhance, reset } = superForm(defaults(zod(partySchema)), {
		SPA: true,
		dataType: 'json',
		validators: zodClient(partySchema),
		applyAction: false,
		invalidateAll: false,
		resetForm: false,
		onUpdate({ form: result }) {
			invalidSubmission = !result.valid;
			if (!result.valid) return;

			const details = result.data;
			onRegister({
				id: crypto.randomUUID(),
				name: details.name,
				identifier: details.identifier,
				type: details.type,
				legalType: details.legalType,
				status: details.status,
				owner: details.owner,
				updatedAt: Date.now(),
				details,
				logo: logoFiles[0],
				documents: [...documents]
			});
			dialog?.closeDialog();
		},
		async onUpdated({ form: result }) {
			if (result.valid || !invalidSubmission) return;
			await tick();
			const firstInvalid = formElement?.querySelector<HTMLElement>('[aria-invalid="true"]');
			const section = firstInvalid?.closest('details');
			if (section) section.open = true;
			firstInvalid?.focus();
		}
	});

	function resetDialog(next: boolean) {
		if (!next) return;
		reset();
		logoFiles = [];
		documents = [];
		invalidSubmission = false;
	}
</script>

{#snippet section(title: string, hint: string, body: Snippet)}
	<Expander header={title} description={hint} Icon={PersonRegular} expanded justify>
		<div class="section-body">
			{@render body()}
		</div>
	</Expander>
{/snippet}

<Dialog bind:this={dialog} bind:open onOpenChange={resetDialog}>
	<DialogTrigger appearance="accent">
		<PersonAddRegular width="1em" aria-hidden="true" />
		{m.party_new()}
	</DialogTrigger>
	<DialogSurface class="party-dialog">
		<div class="dialog-heading">
			<DialogTitle as="h2">{m.party_new()}</DialogTitle>
			<Button
				appearance="subtle"
				aria-label={m.party_close()}
				onclick={() => dialog?.closeDialog()}
			>
				<DismissRegular width="1em" aria-hidden="true" />
			</Button>
		</div>
		{#if open}
			<form bind:this={formElement} method="POST" use:enhance novalidate>
				<DialogContent class="party-content">
					<div class="logo">
						<PartyAvatar name="" file={logoFiles[0]} size={108} />
						<FileUploader
							bind:files={logoFiles}
							accept={logoTypes}
							maxFileSize={partyAttachmentMaxSize}
							description={m.party_logo_formats()}
							aria-label={m.party_upload_logo()}
							wrapperAttributes={{ class: 'logo-uploader' }}
							labels={{
								...uploaderLabels,
								dropTitle: () => m.party_upload_logo(),
								files: m.party_upload_logo(),
								remove: () => m.party_remove_logo()
							}}
						/>
					</div>

					<div class="form-sections">
						{#snippet information()}
							<div class="fields">
								<PartyField
									label={m.party_name()}
									bind:value={$form.name}
									required
									invalid={!!$errors.name}
								/>
								<PartyField
									label={m.party_legal_type()}
									options={legalTypes}
									bind:value={$form.legalType}
									required
									invalid={!!$errors.legalType}
								/>
								<PartyField
									label={m.party_id_type()}
									options={identifiers}
									bind:value={$form.identifierType}
									required
									invalid={!!$errors.identifierType}
								/>
								<PartyField
									label={optionLabel(identifiers, $form.identifierType)}
									bind:value={$form.identifier}
									required
									invalid={!!$errors.identifier}
								/>
								<PartyField
									label={m.party_status()}
									options={statuses}
									bind:value={$form.status}
									required
									invalid={!!$errors.status}
								/>
								<PartyField
									label={m.party_type()}
									options={partyTypes}
									bind:value={$form.type}
									required
									invalid={!!$errors.type}
									onchange={(value) => {
										if (value !== 'supplier') $form.accounts = [];
									}}
								/>
								<PartyField
									label={m.party_country()}
									options={countries}
									bind:value={$form.country}
									required
									invalid={!!$errors.country}
								/>
								<PartyField
									label={m.party_region()}
									bind:value={$form.region}
									required
									invalid={!!$errors.region}
								/>
								<PartyField
									label={m.party_city()}
									bind:value={$form.city}
									required
									invalid={!!$errors.city}
								/>
								<PartyField
									label={m.party_postal_code()}
									bind:value={$form.postalCode}
									required
									invalid={!!$errors.postalCode}
								/>
								<div class="wide">
									<PartyField label={m.party_address()} bind:value={$form.address} multiline />
								</div>
							</div>
						{/snippet}
						{@render section(m.party_info(), m.party_info_hint(), information)}

						{#if $form.type === 'supplier'}
							{#snippet payments()}
								{#each $form.accounts as account, index (account.id)}
									<div class="account">
										<Button
											class="remove-account"
											appearance="subtle"
											onclick={() =>
												($form.accounts = $form.accounts.filter((item) => item.id !== account.id))}
										>
											<DismissRegular width="1em" aria-hidden="true" />
											{m.party_remove_account()}
										</Button>
										<div class="fields">
											<PartyField
												label={m.party_bank()}
												options={banks}
												bind:value={$form.accounts[index].bank}
												required
												invalid={!!$errors.accounts?.[index]?.bank}
											/>
											<PartyField
												label={m.party_account_type()}
												options={accountTypes}
												bind:value={$form.accounts[index].type}
												required
												invalid={!!$errors.accounts?.[index]?.type}
											/>
											<PartyField
												label={m.party_account_number()}
												bind:value={$form.accounts[index].number}
												required
												invalid={!!$errors.accounts?.[index]?.number}
											/>
											<PartyField
												label={m.party_account_email()}
												type="email"
												bind:value={$form.accounts[index].email}
												required
												invalid={!!$errors.accounts?.[index]?.email}
											/>
										</div>
									</div>
								{/each}
								<Button
									appearance="standard"
									onclick={() =>
										($form.accounts = [
											...$form.accounts,
											{ ...emptyAccount, id: crypto.randomUUID() }
										])}
								>
									{m.party_add_account()}
								</Button>
							{/snippet}
							{@render section(m.party_payments(), m.party_payments_hint(), payments)}
						{/if}

						{#snippet contact()}
							<div class="fields">
								<PartyField
									label={m.party_emails()}
									hint={m.party_emails_hint()}
									bind:value={$form.emails}
									invalid={!!$errors.emails}
								/>
								<PartyField
									label={m.party_website()}
									type="url"
									bind:value={$form.website}
									invalid={!!$errors.website}
								/>
								<PartyField label={m.party_phone()} type="tel" bind:value={$form.phone} />
								<PartyField label={m.party_whatsapp()} type="tel" bind:value={$form.whatsapp} />
								{#each socialFields as field (field.key)}
									<PartyField label={field.label()} bind:value={$form[field.key]} />
								{/each}
							</div>
						{/snippet}
						{@render section(m.party_contact(), m.party_contact_hint(), contact)}

						{#snippet attachments()}
							<FileUploader
								bind:files={documents}
								multiple
								accept={partyDocumentTypes}
								maxFileSize={partyAttachmentMaxSize}
								description={m.party_file_formats()}
								aria-label={m.nav_documents()}
								labels={{
									...uploaderLabels,
									dropTitle: () => m.party_drop_files(),
									files: m.nav_documents(),
									remove: (name) => m.party_remove_file({ name })
								}}
							/>
						{/snippet}
						{@render section(m.nav_documents(), m.party_documents_hint(), attachments)}

						{#snippet settings()}
							<div class="fields">
								<PartyField
									label={m.party_currency()}
									options={currencies}
									bind:value={$form.currency}
									required
									invalid={!!$errors.currency}
								/>
								<PartyField
									label={m.party_owner()}
									options={owners}
									bind:value={$form.owner}
									required
									invalid={!!$errors.owner}
								/>
								<div class="wide">
									<PartyField
										label={m.party_public_note()}
										bind:value={$form.publicNote}
										multiline
									/>
								</div>
								<div class="wide">
									<PartyField
										label={m.party_private_note()}
										bind:value={$form.privateNote}
										multiline
									/>
								</div>
							</div>
						{/snippet}
						{@render section(m.party_settings(), m.party_settings_hint(), settings)}
					</div>
				</DialogContent>

				{#if invalidSubmission}<p class="error form-error" role="alert">{m.party_review()}</p>{/if}
				<DialogActions fluid>
					<Button type="submit" appearance="accent">{m.party_register()}</Button>
					<Button appearance="standard" onclick={() => dialog?.closeDialog()}>
						{m.party_cancel()}
					</Button>
				</DialogActions>
			</form>
		{/if}
	</DialogSurface>
</Dialog>

<style>
	:global(dialog.fs-dialog.party-dialog) {
		width: min(38rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
	}
	.dialog-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 16px 20px 8px;
	}
	.dialog-heading :global(.dialog-title) {
		margin: 0;
		padding: 0;
		font-size: 20px;
		font-weight: 600;
	}
	form {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-height: 0;
	}
	form :global(.party-content) {
		display: grid;
		gap: 8px;
		min-height: 0;
		overflow: auto;
		scroll-padding-block: 16px;
		padding: 2px 20px 4px;
	}
	.logo {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		padding: 8px 0 14px;
	}
	.logo :global(.logo-uploader) {
		flex: 1;
		min-width: 0;
	}
	.form-sections,
	.section-body,
	.account {
		display: grid;
		gap: 10px;
	}
	.section-body {
		padding: 12px;
	}
	.fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
	}
	.wide {
		grid-column: 1 / -1;
	}
	.account {
		padding-block-end: 12px;
		border-block-end: 1px solid var(--fs-control-stroke-default);
	}
	.account :global(.remove-account) {
		justify-self: end;
	}
	.error {
		margin: 0;
		color: var(--fs-system-critical);
		font-size: 12px;
	}
	.form-error {
		padding-inline: 20px;
	}
	@media (max-width: 500px) {
		.logo {
			flex-direction: column;
		}
		.logo :global(.logo-uploader) {
			width: 100%;
		}
		.fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
