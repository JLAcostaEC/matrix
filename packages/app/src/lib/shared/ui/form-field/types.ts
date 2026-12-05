import type { Label } from 'fluentui-svelte';
import type { ComponentProps } from 'svelte';
import type { InputConstraint } from 'sveltekit-superforms';

type LabelTooltipProps = Pick<
	ComponentProps<typeof Label>,
	'tooltipContent' | 'tooltipBadge' | 'tooltipProps' | 'tooltipButtonAttributes'
>;

export type FormFieldProps = LabelTooltipProps & {
	label: string;
	name?: string;
	value?: string;
	options?: readonly { value: string; label: string | (() => string) }[];
	type?: 'text' | 'email' | 'url' | 'tel' | 'number' | 'date';
	multiline?: boolean;
	constraints?: InputConstraint;
	required?: boolean;
	errors?: readonly string[];
	hint?: string;
	message?: string;
	placeholder?: string;
	onchange?: (value: string) => void;
};
