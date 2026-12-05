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
	} from '../../data/options.js';
	import { emptyAccount, partySchema } from '../../data/party-schema.js';
	import type { NewPartyDialogProps } from './types.js';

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

	let { onRegister }: NewPartyDialogProps = $props();
	let open = $state(false);
	let formElement = $state<HTMLFormElement>();
	let logoFiles = $state<FileUploaderFile[]>([]);
	let documents = $state<FileUploaderFile[]>([]);
	let invalidSubmission = $state(false);
	// let scrollTarget = $state<HTMLElement>(null);

	const { form, errors, constraints, message, enhance, reset } = superForm(
		defaults(zod(partySchema)),
		{
			SPA: true,
			dataType: 'json',
			validators: zodClient(partySchema),
			applyAction: false,
			invalidateAll: false,
			resetForm: false,
			onUpdate({ form: result }) {
				invalidSubmission = !result.valid;
				if (!result.valid) {
					result.message = m.party_review();
					return;
				}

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
				open = false;
			},
			async onUpdated({ form: result }) {
				if (result.valid || !invalidSubmission) return;
				await tick();
				const firstInvalid = formElement?.querySelector<HTMLElement>('[aria-invalid="true"]');
				const section = firstInvalid?.closest('details');
				if (section) section.open = true;
				firstInvalid?.focus();
			}
		}
	);

	function openDrawer() {
		reset();
		logoFiles = [];
		documents = [];
		invalidSubmission = false;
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
		<form bind:this={formElement} method="POST" use:enhance novalidate>
			<DrawerBody
				class="party-content"
				role="region"
				// bind:ref={scrollTarget}
				aria-label={m.party_new()}
				tabindex={0}
			>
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
							<FormField
								name="name"
								constraints={$constraints.name}
								errors={$errors.name}
								label={m.party_name()}
								bind:value={$form.name}
								required
							/>
							<FormField
								name="legalType"
								constraints={$constraints.legalType}
								errors={$errors.legalType}
								label={m.party_legal_type()}
								options={legalTypes}
								bind:value={$form.legalType}
								required
							/>
							<FormField
								name="identifierType"
								constraints={$constraints.identifierType}
								errors={$errors.identifierType}
								label={m.party_id_type()}
								options={identifiers}
								bind:value={$form.identifierType}
								required
							/>
							<FormField
								name="identifier"
								constraints={$constraints.identifier}
								errors={$errors.identifier}
								label={optionLabel(identifiers, $form.identifierType)}
								bind:value={$form.identifier}
								required
							/>
							<FormField
								name="status"
								constraints={$constraints.status}
								errors={$errors.status}
								label={m.party_status()}
								options={statuses}
								bind:value={$form.status}
								required
							/>
							<FormField
								name="type"
								constraints={$constraints.type}
								errors={$errors.type}
								label={m.party_type()}
								options={partyTypes}
								bind:value={$form.type}
								required
								onchange={(value) => {
									if (value !== 'supplier') $form.accounts = [];
								}}
							/>
							<FormField
								name="country"
								constraints={$constraints.country}
								errors={$errors.country}
								label={m.party_country()}
								options={countries}
								bind:value={$form.country}
								required
							/>
							<FormField
								name="region"
								constraints={$constraints.region}
								errors={$errors.region}
								label={m.party_region()}
								bind:value={$form.region}
								required
							/>
							<FormField
								name="city"
								constraints={$constraints.city}
								errors={$errors.city}
								label={m.party_city()}
								bind:value={$form.city}
								required
							/>
							<FormField
								name="postalCode"
								constraints={$constraints.postalCode}
								errors={$errors.postalCode}
								label={m.party_postal_code()}
								bind:value={$form.postalCode}
								required
							/>
							<div class="wide">
								<FormField
									name="address"
									constraints={$constraints.address}
									errors={$errors.address}
									required={false}
									label={m.party_address()}
									bind:value={$form.address}
									multiline
								/>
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
										<FormField
											name={`accounts[${index}].bank`}
											constraints={$constraints.accounts?.bank}
											errors={$errors.accounts?.[index]?.bank}
											label={m.party_bank()}
											options={banks}
											bind:value={$form.accounts[index].bank}
											required
										/>
										<FormField
											name={`accounts[${index}].type`}
											constraints={$constraints.accounts?.type}
											errors={$errors.accounts?.[index]?.type}
											label={m.party_account_type()}
											options={accountTypes}
											bind:value={$form.accounts[index].type}
											required
										/>
										<FormField
											name={`accounts[${index}].number`}
											constraints={$constraints.accounts?.number}
											errors={$errors.accounts?.[index]?.number}
											label={m.party_account_number()}
											bind:value={$form.accounts[index].number}
											required
										/>
										<FormField
											name={`accounts[${index}].email`}
											constraints={$constraints.accounts?.email}
											errors={$errors.accounts?.[index]?.email}
											label={m.party_account_email()}
											type="email"
											bind:value={$form.accounts[index].email}
											required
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
							<FormField
								name="emails"
								constraints={$constraints.emails}
								errors={$errors.emails}
								required={false}
								label={m.party_emails()}
								hint={m.party_emails_hint()}
								bind:value={$form.emails}
							/>
							<FormField
								name="website"
								constraints={$constraints.website}
								errors={$errors.website}
								required={false}
								label={m.party_website()}
								type="url"
								bind:value={$form.website}
							/>
							<FormField
								name="phone"
								constraints={$constraints.phone}
								errors={$errors.phone}
								required={false}
								label={m.party_phone()}
								type="tel"
								bind:value={$form.phone}
							/>
							<FormField
								name="whatsapp"
								constraints={$constraints.whatsapp}
								errors={$errors.whatsapp}
								required={false}
								label={m.party_whatsapp()}
								type="tel"
								bind:value={$form.whatsapp}
							/>
							{#each socialFields as field (field.key)}
								<FormField
									name={field.key}
									constraints={$constraints[field.key]}
									errors={$errors[field.key]}
									required={false}
									label={field.label()}
									bind:value={$form[field.key]}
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
								constraints={$constraints.currency}
								errors={$errors.currency}
								label={m.party_currency()}
								options={currencies}
								bind:value={$form.currency}
								required
							/>
							<FormField
								name="owner"
								constraints={$constraints.owner}
								errors={$errors.owner}
								label={m.party_owner()}
								options={owners}
								bind:value={$form.owner}
								required
							/>
							<div class="wide">
								<FormField
									name="publicNote"
									constraints={$constraints.publicNote}
									errors={$errors.publicNote}
									required={false}
									label={m.party_public_note()}
									bind:value={$form.publicNote}
									multiline
								/>
							</div>
							<div class="wide">
								<FormField
									name="privateNote"
									constraints={$constraints.privateNote}
									errors={$errors.privateNote}
									required={false}
									label={m.party_private_note()}
									bind:value={$form.privateNote}
									multiline
								/>
							</div>
						</div>
					{/snippet}
					{@render section(m.party_settings(), m.party_settings_hint(), settings)}
				</div>
			</DrawerBody>

			{#if $message}
				<p class="error form-error" role="alert">{$message}</p>
			{/if}
			<DrawerFooter class="party-actions">
				<Button type="submit" appearance="accent">{m.party_register()}</Button>
				<Button type="button" appearance="standard" onclick={() => (open = false)}>
					{m.party_cancel()}
				</Button>
			</DrawerFooter>
		</form>
	{/if}
</Drawer>

<!-- 
For some reason we are getting Scroll Lag 
issues here (maybe due to OverlayScrollbars 
incompatibility with <dialog> elements 
[Not verified yet])

Also scrollTarget variable is commented and binding removed from <DrawerContent>

<ScrollBar
	scrollRef={scrollTarget}
	viewportAttributes={{ 'data-party-viewport': '', 'aria-label': m.party_new() }}
/> 
-->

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
	.error {
		margin: 0;
		color: var(--fs-system-critical);
		font-size: 12px;
	}
	.form-error {
		padding: 8px 24px 0;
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
