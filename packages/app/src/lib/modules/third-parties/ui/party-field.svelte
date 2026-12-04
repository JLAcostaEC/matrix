<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import {
		DatePicker,
		DropdownSelect,
		DropdownSelectOption,
		Label,
		TextArea,
		TextBox
	} from 'fluentui-svelte';
	import type { PartyOption } from '../data/options.js';

	let {
		label,
		value = $bindable(''),
		options,
		type = 'text',
		multiline = false,
		required = false,
		invalid = false,
		hint,
		onchange
	}: {
		label: string;
		value?: string;
		options?: readonly PartyOption[];
		type?: 'text' | 'email' | 'url' | 'tel' | 'number' | 'date';
		multiline?: boolean;
		required?: boolean;
		invalid?: boolean;
		hint?: string;
		onchange?: (value: string) => void;
	} = $props();
	const id = $props.id();
	const feedbackId = `${id}-feedback`;
	const wrapperAttributes = { style: 'inline-size: 100%; min-inline-size: 0' };
	const attributes = $derived({
		id,
		required,
		'aria-invalid': invalid ? ('true' as const) : undefined,
		'aria-describedby': invalid || hint ? feedbackId : undefined
	});
</script>

<Label
	{label}
	required={required ? { message: m.party_required() } : undefined}
	for={id}
	labelPosition="above"
	wrapperAttributes={{ style: 'display: flex; min-inline-size: 0' }}
>
	{#if options}
		<DropdownSelect
			{...attributes}
			{wrapperAttributes}
			placeholder={m.party_select()}
			bind:value={
				() => value,
				(next) => {
					value = String(next ?? '');
					onchange?.(value);
				}
			}
		>
			{#each options as option (option.value)}
				<DropdownSelectOption value={option.value}>{option.label()}</DropdownSelectOption>
			{/each}
		</DropdownSelect>
	{:else if multiline}
		<TextArea
			{...attributes}
			{wrapperAttributes}
			rows={3}
			placeholder=""
			style="flex: 1 1 0; field-sizing: fixed; min-inline-size: 0; min-block-size: 84px"
			bind:value
		/>
	{:else if type === 'date'}
		<DatePicker
			{...attributes}
			{wrapperAttributes}
			bind:value
			popupLabel={label}
			columnLabels={{ day: m.party_day(), month: m.party_month(), year: m.party_year() }}
		/>
	{:else}
		<TextBox
			{...attributes}
			{wrapperAttributes}
			{type}
			placeholder=""
			hideActionButtons
			justify
			bind:value={() => value, (next) => (value = String(next ?? ''))}
		/>
	{/if}
	{#if invalid || hint}
		<span id={feedbackId} class:invalid>{invalid ? m.party_invalid() : hint}</span>
	{/if}
</Label>

<style>
	span {
		color: var(--fs-text-secondary);
		font-size: 12px;
	}
	span.invalid {
		color: var(--fs-system-critical);
	}
</style>
