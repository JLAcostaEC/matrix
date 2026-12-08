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
	import type { FormFieldProps } from './types.js';

	let {
		label,
		name,
		value = $bindable(''),
		options,
		type = 'text',
		multiline = false,
		constraints,
		required: requiredOverride,
		errors,
		hint,
		message,
		placeholder,
		onchange,
		tooltipContent,
		tooltipBadge,
		tooltipProps,
		tooltipButtonAttributes
	}: FormFieldProps = $props();

	const id = $props.id();
	const feedbackId = `${id}-feedback`;
	const wrapperAttributes = { style: 'inline-size: 100%; min-inline-size: 0' };
	const required = $derived(requiredOverride ?? constraints?.required);
	const invalid = $derived(!!errors?.length);
	const feedbackAttributes = $derived({
		'aria-invalid': invalid ? ('true' as const) : undefined,
		'aria-describedby': invalid || hint || message ? feedbackId : undefined
	});
	const attributes = $derived({ id, name, required, ...feedbackAttributes });

	function dateConstraint(bound: string | number | undefined) {
		// Superforms can return ISO timestamps while date inputs expect a calendar date.
		return typeof bound === 'string' ? bound.split('T', 1)[0] : undefined;
	}

	function setValue(next: string | number | string[] | null | undefined) {
		const updatedValue = String(next ?? '');
		if (updatedValue === value) return;
		value = updatedValue;
		onchange?.(value);
	}
</script>

<Label
	{label}
	{tooltipContent}
	{tooltipBadge}
	{tooltipProps}
	tooltipButtonAttributes={{
		'aria-label': m.field_more_information(),
		...tooltipButtonAttributes
	}}
	required={required ? { message: m.field_required() } : undefined}
	for={id}
	labelPosition="above"
	wrapperAttributes={{ style: 'display: flex; min-inline-size: 0' }}
>
	{#if options}
		<DropdownSelect
			{...attributes}
			{wrapperAttributes}
			placeholder={placeholder ?? m.field_select()}
			bind:value={() => value, setValue}
		>
			{#each options as option (option.value)}
				<DropdownSelectOption value={option.value}>
					{typeof option.label === 'function' ? option.label() : option.label}
				</DropdownSelectOption>
			{/each}
		</DropdownSelect>
	{:else if multiline}
		<TextArea
			{...attributes}
			{wrapperAttributes}
			minlength={constraints?.minlength}
			maxlength={constraints?.maxlength}
			rows={3}
			placeholder={placeholder ?? ''}
			style="flex: 1 1 0; field-sizing: fixed; min-inline-size: 0; min-block-size: 84px"
			bind:value={() => value, setValue}
		/>
	{:else if type === 'date'}
		<DatePicker
			{...attributes}
			{wrapperAttributes}
			min={dateConstraint(constraints?.min)}
			max={dateConstraint(constraints?.max)}
			step={constraints?.step}
			buttonAttributes={feedbackAttributes}
			bind:value={() => value, setValue}
			popupLabel={label}
			columnLabels={{ day: m.field_day(), month: m.field_month(), year: m.field_year() }}
		/>
	{:else}
		<TextBox
			{...constraints}
			{...attributes}
			{wrapperAttributes}
			{type}
			placeholder={placeholder ?? ''}
			hideActionButtons
			justify
			bind:value={() => value, setValue}
		/>
	{/if}
	{#if invalid || hint || message}
		<span id={feedbackId} class="feedback">
			{#if errors?.length}
				{#each errors as error, index (index)}
					<span class="error">{error}</span>
				{/each}
			{:else if hint}
				<span>{hint}</span>
			{/if}
			{#if message}
				<span role="status">{message}</span>
			{/if}
		</span>
	{/if}
</Label>

<style>
	.feedback {
		display: grid;
		color: var(--fs-text-secondary);
		font-size: 12px;
	}
	.error {
		color: var(--fs-system-critical);
	}
</style>
