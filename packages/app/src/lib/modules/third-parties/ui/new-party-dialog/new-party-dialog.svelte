<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import Avatar from '#shared/ui/avatar/avatar.svelte';
	import FormField from '#shared/ui/form-field/form-field.svelte';
	import DismissRegular from 'fluentui-icons-svelte/DismissRegular.svelte';
	import PersonAddRegular from 'fluentui-icons-svelte/PersonAddRegular.svelte';
	import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
	import {
		Button,
		Drawer,
		DrawerBody,
		DrawerFooter,
		DrawerHeader,
		Expander,
		FileUploader,
		// ScrollBar,
		type FileUploaderFile
	} from 'fluentui-svelte';
	import type { Snippet } from 'svelte';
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
	} from '../../data/options.js';
	import { emptyAccount, initialPartyDraft } from '../../data/party-draft.js';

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

	let open = $state(false);
	let draft = $state({ ...initialPartyDraft });
	let logoFiles = $state<FileUploaderFile[]>([]);
	let documents = $state<FileUploaderFile[]>([]);

	function openDrawer() {
		draft = { ...initialPartyDraft, accounts: [] };
		logoFiles = [];
		documents = [];
		open = true;
	}
</script>

{#snippet section(title: string, hint: string, body: Snippet)}
	<Expander header={title} description={hint} Icon={PersonRegular} justify>
		<div class="section-body">
			{@render body()}
		</div>
	</Expander>
{/snippet}

<Button appearance="accent" aria-haspopup="dialog" onclick={openDrawer}>
	<PersonAddRegular width="1em" aria-hidden="true" />
	{m.party_new()}
</Button>

<Drawer bind:open position="end" size="38rem" floating class="party-registration-drawer">
	<DrawerHeader title={m.party_new()} closeLabel={m.party_close()} />
	{#if open}
		<form method="dialog" novalidate>
			<DrawerBody class="party-content" role="region" aria-label={m.party_new()} tabindex={0}>
				<div class="logo">
					<Avatar name="" file={logoFiles[0]} size={108} decorative />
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
							<FormField name="name" label={m.party_name()} bind:value={draft.name} required />
							<FormField
								name="legalType"
								label={m.party_legal_type()}
								options={legalTypes}
								bind:value={draft.legalType}
								required
							/>
							<FormField
								name="identifierType"
								label={m.party_id_type()}
								options={identifiers}
								bind:value={draft.identifierType}
								required
							/>
							<FormField
								name="identifier"
								label={optionLabel(identifiers, draft.identifierType)}
								bind:value={draft.identifier}
								required
							/>
							<FormField
								name="status"
								label={m.party_status()}
								options={statuses}
								bind:value={draft.status}
								required
							/>
							<FormField
								name="type"
								label={m.party_type()}
								options={partyTypes}
								bind:value={draft.type}
								required
							/>
							<FormField
								name="country"
								label={m.party_country()}
								options={countries}
								bind:value={draft.country}
								required
							/>
							<FormField
								name="region"
								label={m.party_region()}
								bind:value={draft.region}
								required
							/>
							<FormField name="city" label={m.party_city()} bind:value={draft.city} required />
							<FormField
								name="postalCode"
								label={m.party_postal_code()}
								bind:value={draft.postalCode}
								required
							/>
							<div class="wide">
								<FormField
									name="address"
									required={false}
									label={m.party_address()}
									bind:value={draft.address}
									multiline
								/>
							</div>
						</div>
					{/snippet}
					{@render section(m.party_info(), m.party_info_hint(), information)}

					{#if draft.type === 'supplier'}
						{#snippet payments()}
							{#each draft.accounts as account, index (account.id)}
								<div class="account">
									<Button
										class="remove-account"
										appearance="subtle"
										onclick={() =>
											(draft.accounts = draft.accounts.filter((item) => item.id !== account.id))}
									>
										<DismissRegular width="1em" aria-hidden="true" />
										{m.party_remove_account()}
									</Button>
									<div class="fields">
										<FormField
											name={`accounts[${index}].bank`}
											label={m.party_bank()}
											options={banks}
											bind:value={draft.accounts[index].bank}
											required
										/>
										<FormField
											name={`accounts[${index}].type`}
											label={m.party_account_type()}
											options={accountTypes}
											bind:value={draft.accounts[index].type}
											required
										/>
										<FormField
											name={`accounts[${index}].number`}
											label={m.party_account_number()}
											bind:value={draft.accounts[index].number}
											required
										/>
										<FormField
											name={`accounts[${index}].email`}
											label={m.party_account_email()}
											type="email"
											bind:value={draft.accounts[index].email}
											required
										/>
									</div>
								</div>
							{/each}
							<Button
								appearance="standard"
								onclick={() =>
									(draft.accounts = [
										...draft.accounts,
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
							<FormField
								name="emails"
								required={false}
								label={m.party_emails()}
								hint={m.party_emails_hint()}
								bind:value={draft.emails}
							/>
							<FormField
								name="website"
								required={false}
								label={m.party_website()}
								type="url"
								bind:value={draft.website}
							/>
							<FormField
								name="phone"
								required={false}
								label={m.party_phone()}
								type="tel"
								bind:value={draft.phone}
							/>
							<FormField
								name="whatsapp"
								required={false}
								label={m.party_whatsapp()}
								type="tel"
								bind:value={draft.whatsapp}
							/>
							{#each socialFields as field (field.key)}
								<FormField
									name={field.key}
									required={false}
									label={field.label()}
									bind:value={draft[field.key]}
								/>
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
							<FormField
								name="currency"
								label={m.party_currency()}
								options={currencies}
								bind:value={draft.currency}
								required
							/>
							<FormField
								name="owner"
								label={m.party_owner()}
								options={owners}
								bind:value={draft.owner}
								required
							/>
							<div class="wide">
								<FormField
									name="publicNote"
									required={false}
									label={m.party_public_note()}
									bind:value={draft.publicNote}
									multiline
								/>
							</div>
							<div class="wide">
								<FormField
									name="privateNote"
									required={false}
									label={m.party_private_note()}
									bind:value={draft.privateNote}
									multiline
								/>
							</div>
						</div>
					{/snippet}
					{@render section(m.party_settings(), m.party_settings_hint(), settings)}
				</div>
			</DrawerBody>

			<DrawerFooter class="party-actions">
				<Button type="submit" appearance="accent">{m.party_register()}</Button>
				<Button type="button" appearance="standard" onclick={() => (open = false)}>
					{m.party_cancel()}
				</Button>
			</DrawerFooter>
		</form>
	{/if}
</Drawer>

<style>
	form {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		min-block-size: 0;
	}
	form :global(.party-content) {
		display: grid;
		align-content: start;
		gap: 8px;
		overscroll-behavior: none;
		scroll-padding-block: 16px;
		scrollbar-color: var(--fs-control-strong-default) transparent;
		scrollbar-width: thin;
	}
	form :global(.party-actions > button) {
		flex: 1;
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
