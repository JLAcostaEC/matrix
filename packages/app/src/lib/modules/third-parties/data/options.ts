import * as m from '#lib/paraglide/messages.js';

export type PartyOption = { value: string; label: () => string };

export const partyAttachmentMaxSize = 50_000_000;
export const partyDocumentTypes =
	'.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp,.txt,.csv,.jpg,.jpeg,.png,.webp,.mp4';

export const contactRoles = [
	{ value: 'sales', label: m.party_contact_sales },
	{ value: 'billing', label: m.party_contact_billing },
	{ value: 'follow-up', label: m.party_contact_follow_up },
	{ value: 'shipping', label: m.party_contact_shipping }
];
export const paymentPlans = [
	{ value: 'on-delivery', label: m.party_on_delivery },
	{ value: 'immediate', label: m.party_immediate_payment },
	{ value: 'net-30', label: m.party_net_30 }
];

export const partyTypes = [
	{ value: 'prospect', label: m.party_prospect },
	{ value: 'customer', label: m.party_customer },
	{ value: 'supplier', label: m.party_supplier }
];
export const legalTypes = [
	{ value: 'individual', label: m.party_individual },
	{ value: 'company', label: m.party_company }
];
export const identifiers = [
	{ value: 'passport', label: m.party_passport },
	{ value: 'national-id', label: m.party_national_id },
	{ value: 'tax-id', label: m.party_tax_id }
];
export const statuses = [
	{ value: 'active', label: m.party_active },
	{ value: 'inactive', label: m.party_inactive }
];
export const countries = [
	{ value: 'DO', label: m.party_dominican_republic },
	{ value: 'US', label: m.party_united_states },
	{ value: 'ES', label: m.party_spain },
	{ value: 'other', label: m.party_other }
];
export const banks = [
	{ value: 'banreservas', label: () => 'Banreservas' },
	{ value: 'popular', label: () => 'Banco Popular' },
	{ value: 'bhd', label: () => 'Banco BHD' },
	{ value: 'other', label: m.party_other }
];
export const accountTypes = [
	{ value: 'checking', label: m.party_checking },
	{ value: 'savings', label: m.party_savings }
];
export const currencies = [
	{ value: 'DOP', label: m.party_dominican_peso },
	{ value: 'USD', label: m.party_us_dollar },
	{ value: 'EUR', label: m.party_euro }
];
export const owners = [
	{ value: 'juan-estevez', label: () => 'Juan Estevez' },
	{ value: 'john-doe', label: () => 'John Doe' }
];

export function optionLabel(options: readonly PartyOption[], value: string) {
	return options.find((option) => option.value === value)?.label() ?? value;
}
