export const emptyAccount = { bank: '', type: '', number: '', email: '' };

type AccountDraft = typeof emptyAccount & { id: string };

export const initialPartyDraft = {
	name: '',
	legalType: 'individual',
	identifierType: 'passport',
	identifier: '',
	status: 'active',
	type: 'prospect',
	country: 'DO',
	region: '',
	city: '',
	postalCode: '',
	address: '',
	accounts: [] as AccountDraft[],
	emails: '',
	website: '',
	phone: '',
	whatsapp: '',
	telegram: '',
	facebook: '',
	instagram: '',
	linkedin: '',
	youtube: '',
	currency: 'DOP',
	owner: 'juan-estevez',
	publicNote: '',
	privateNote: ''
};

export type PartyDraft = typeof initialPartyDraft;
