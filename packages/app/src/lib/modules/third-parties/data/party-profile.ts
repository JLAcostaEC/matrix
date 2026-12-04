import * as m from '#lib/paraglide/messages.js';
import type { PartyDocument, PartyProfile, PartyRecord } from '../types/party.js';

const sampleDate = Date.UTC(2026, 0, 1, 12);
const sampleContacts = [
	['Jorge Luis Acosta Escudero', 'sales', '+1 809 555 0187', 'jorge@example.com'],
	['Juan Angel Guedez Gordillo', 'billing', '+1 809 555 0192', 'juan@example.com'],
	['Estefania Gonzalez', 'follow-up', '+1 809 555 0195', 'estefania@example.com'],
	['Gabriela Alvarez', 'shipping', '+1 809 555 0198', 'gabriela@example.com']
] as const;

export function getPartyProfile(record: PartyRecord): PartyProfile {
	if (record.profile) return record.profile;

	const sample = record.id === 'demo-1';
	return {
		createdAt: sample ? Date.UTC(2024, 0, 1, 12) : record.updatedAt,
		nature: sample ? m.party_small_business() : '',
		country: record.details?.country ?? (sample ? 'DO' : ''),
		currency: record.details?.currency ?? (sample ? 'DOP' : ''),
		address: record.details?.address ?? (sample ? 'Av. Lincoln, Santo Domingo' : ''),
		privateNote: record.details?.privateNote ?? (sample ? m.party_sample_note() : ''),
		categories: sample ? [1, 2, 3].map((number) => m.party_category_number({ number })) : [],
		contacts: sample
			? sampleContacts.map(([name, role, phone, email], index) => ({
					id: 'demo-contact-' + index,
					name,
					role,
					phone,
					email,
					status: 'active',
					note: '',
					files: []
				}))
			: [],
		payments: sample
			? ['bhd', 'popular', 'Banreservas', 'Chase Bank'].map((bank, index) => ({
					id: 'demo-payment-' + index,
					bank,
					type: index === 1 ? 'checking' : 'savings',
					number: '00012345' + index,
					swift: index === 3 ? 'CHASUS33' : '',
					email: sampleContacts[index]?.[3] ?? ''
				}))
			: (record.details?.accounts ?? []).map((account) => ({ ...account, swift: '' })),
		documents: (record.documents ?? [])
			.map<PartyDocument>((file, index) => ({
				id: record.id + '-attachment-' + index,
				name: file.name,
				size: file.size,
				date: file.lastModified,
				owner: record.owner,
				file
			}))
			.concat(
				sample
					? [1, 2, 3, 4].map((number) => ({
							id: 'demo-document-' + number,
							name: 'Documento_' + number + '.pdf',
							size: 1_000_000,
							date: sampleDate,
							owner: record.owner,
							file: undefined
						}))
					: []
			),
		projects: sample
			? [1, 2, 3, 4].map((number) => ({
					id: 'demo-project-' + number,
					name: m.party_project_number({ number }),
					progress: 70,
					total: 80,
					supervisor: record.owner,
					start: '2026-01-01',
					due: '2026-03-31'
				}))
			: [],
		preferences: {
			paymentPlan: 'on-delivery',
			taxExempt: false,
			email: true,
			sms: false,
			whatsapp: true,
			telegram: false
		}
	};
}
