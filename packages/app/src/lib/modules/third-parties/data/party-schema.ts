import * as m from '#lib/paraglide/messages.js';
import { z } from 'zod';
import {
	accountTypes,
	banks,
	countries,
	currencies,
	identifiers,
	legalTypes,
	owners,
	partyTypes,
	statuses,
	type PartyOption
} from './options.js';

const text = z.string().trim();
const required = text.min(1, { error: () => m.field_required() });
const email = z.email({ error: () => m.party_invalid_email() });

function choice(options: readonly PartyOption[]) {
	return z.string().refine((value) => options.some((option) => option.value === value), {
		error: () => m.party_invalid()
	});
}

const accountSchema = z.object({
	id: z.string(),
	bank: choice(banks),
	type: choice(accountTypes),
	number: required,
	email: text.pipe(email)
});

export const emptyAccount = { bank: '', type: '', number: '', email: '' };

export const partySchema = z.object({
	name: required,
	legalType: choice(legalTypes).default('individual'),
	identifierType: choice(identifiers).default('passport'),
	identifier: required,
	status: choice(statuses).default('active'),
	type: choice(partyTypes).default('prospect'),
	country: choice(countries).default('DO'),
	region: required,
	city: required,
	postalCode: required,
	address: text,
	accounts: z.array(accountSchema).default([]),
	emails: text.refine(
		(value) => !value || value.split(',').every((item) => email.safeParse(item.trim()).success),
		{ error: () => m.party_invalid_email() }
	),
	website: text.refine(
		(value) => !value || z.url({ protocol: /^https?$/ }).safeParse(value).success,
		{ error: () => m.party_invalid_website() }
	),
	phone: text,
	whatsapp: text,
	telegram: text,
	facebook: text,
	instagram: text,
	linkedin: text,
	youtube: text,
	currency: choice(currencies).default('DOP'),
	owner: choice(owners).default('juan-estevez'),
	publicNote: text,
	privateNote: text
});

export type PartyDraft = z.infer<typeof partySchema>;
