import type { PartyDraft } from '../data/party-schema.js';
import type { FileUploaderFile } from 'fluentui-svelte';

export type PartyRecord = Pick<
	PartyDraft,
	'name' | 'identifier' | 'type' | 'legalType' | 'status' | 'owner'
> & {
	id: string;
	updatedAt: number;
	details?: PartyDraft;
	logo?: File;
	documents?: readonly File[];
	profile?: PartyProfile;
};

export type PartyContact = {
	id: string;
	name: string;
	role: string;
	status: string;
	email: string;
	phone: string;
	note: string;
	files: FileUploaderFile[];
};

export type PartyPayment = {
	id: string;
	bank: string;
	type: string;
	number: string;
	swift: string;
	email: string;
};

export type PartyDocument = {
	id: string;
	name: string;
	size: number;
	date: number;
	owner: string;
	file?: File;
};

export type PartyProject = {
	id: string;
	name: string;
	progress: number;
	total: number;
	supervisor: string;
	start: string;
	due: string;
};

export type PartyPreferences = {
	paymentPlan: string;
	taxExempt: boolean;
	email: boolean;
	sms: boolean;
	whatsapp: boolean;
	telegram: boolean;
};

export type PartyProfile = {
	createdAt: number;
	nature: string;
	country: string;
	currency: string;
	address: string;
	privateNote: string;
	categories: string[];
	contacts: PartyContact[];
	payments: PartyPayment[];
	documents: PartyDocument[];
	projects: PartyProject[];
	preferences: PartyPreferences;
};
