<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
	import {
		Button,
		Dialog,
		DialogActions,
		DialogContent,
		DialogSurface,
		DialogTitle,
		Expander,
		FileUploader
	} from 'fluentui-svelte';
	import { untrack } from 'svelte';
	import {
		contactRoles,
		optionLabel,
		partyAttachmentMaxSize,
		partyDocumentTypes,
		statuses
	} from '../data/options.js';
	import type { PartyContact } from '../types/party.js';
	import PartyField from './party-field.svelte';

	let {
		partyName,
		contact,
		onSave,
		onClose
	}: {
		partyName: string;
		contact: PartyContact | null;
		onSave: (contacts: PartyContact[]) => void;
		onClose: () => void;
	} = $props();

	let drafts = $state(
		untrack(() => (contact ? [{ ...contact, files: [...contact.files] }] : [newContact()]))
	);

	function newContact(): PartyContact {
		return {
			id: crypto.randomUUID(),
			name: '',
			role: 'billing',
			status: 'active',
			email: '',
			phone: '',
			note: '',
			files: []
		};
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		onSave($state.snapshot(drafts).map((draft) => ({ ...draft, name: draft.name.trim() })));
	}
</script>

<Dialog
	open
	onOpenChange={(open) => {
		if (!open) onClose();
	}}
>
	<DialogSurface class="party-contact-dialog">
		<DialogTitle as="h2">{m.party_contact_dialog()}</DialogTitle>
		<form onsubmit={submit}>
			<DialogContent>
				<p class="hint">{m.party_contact_dialog_hint({ name: partyName })}</p>
				<div class="drafts">
					{#each drafts as draft (draft.id)}
						<Expander
							header={draft.name || m.party_new_contact()}
							description={optionLabel(contactRoles, draft.role)}
							Icon={PersonRegular}
							expanded
							justify
						>
							<div class="fields">
								<PartyField label={m.party_contact_name()} bind:value={draft.name} required />
								<PartyField
									label={m.party_status()}
									options={statuses}
									bind:value={draft.status}
									required
								/>
								<PartyField
									label={m.party_contact_role()}
									options={contactRoles}
									bind:value={draft.role}
									required
								/>
								<PartyField
									label={m.party_email()}
									type="email"
									bind:value={draft.email}
									required
								/>
								<PartyField label={m.party_phone()} type="tel" bind:value={draft.phone} required />
								<div class="wide">
									<PartyField label={m.party_private_note()} bind:value={draft.note} multiline />
								</div>
								<div class="wide">
									<FileUploader
										bind:files={draft.files}
										multiple
										accept={partyDocumentTypes}
										maxFileSize={partyAttachmentMaxSize}
										description={m.party_file_formats()}
										aria-label={m.nav_documents()}
										labels={{
											dropTitle: () => m.party_drop_files(),
											dropActive: m.party_drop_active(),
											browse: m.party_browse(),
											dismiss: m.party_close(),
											files: m.nav_documents(),
											remove: (name) => m.party_remove_file({ name }),
											wrongType: () => m.party_file_error(),
											tooLarge: () => m.party_file_error()
										}}
									/>
								</div>
							</div>
						</Expander>
					{/each}
				</div>
				{#if !contact}
					<Button
						type="button"
						class="add-contact"
						onclick={() => (drafts = [...drafts, newContact()])}
					>
						{m.party_add_another_contact()}
					</Button>
				{/if}
			</DialogContent>
			<DialogActions fluid>
				<Button type="submit" appearance="accent">
					{contact ? m.party_save() : m.party_register()}
				</Button>
				<Button type="button" onclick={onClose}>{m.party_cancel()}</Button>
			</DialogActions>
		</form>
	</DialogSurface>
</Dialog>

<style>
	:global(dialog.fs-dialog.party-contact-dialog) {
		width: min(36rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
	}
	form {
		display: flex;
		flex-direction: column;
		min-height: 0;
	}
	.hint {
		margin: 0 0 12px;
		color: var(--fs-text-secondary);
	}
	.drafts {
		display: grid;
		gap: 12px;
	}
	.fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		padding: 12px;
	}
	.wide {
		grid-column: 1 / -1;
	}
	form :global(.add-contact) {
		margin-top: 12px;
		width: 100%;
	}
	@media (max-width: 520px) {
		.fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
