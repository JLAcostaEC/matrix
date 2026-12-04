import * as m from '#lib/paraglide/messages.js';
import type { PartyRecord } from '../types/party.js';

const samples = [
	['OverVisuals SRL', 'supplier', 'company', 'inactive', 'juan-estevez'],
	['Comercial Duarte', 'customer', 'company', 'active', 'john-doe'],
	['Taller del Caribe', 'supplier', 'company', 'active', 'juan-estevez'],
	['Estudio Nativo', 'customer', 'company', 'inactive', 'john-doe'],
	['María Peña', 'prospect', 'individual', 'active', 'juan-estevez']
] as const;

export const demoParties: readonly PartyRecord[] = samples.map(
	([name, type, legalType, status, owner], index) => ({
		id: `demo-${index + 1}`,
		identifier: `10000000${index + 1}`,
		updatedAt: Date.UTC(2026, 10, 24 - index, 12),
		name,
		type,
		legalType,
		status,
		owner
	})
);

export const quoteMetrics = [
	{ label: m.party_approved_quotes, total: 6, tone: 'success' },
	{ label: m.party_open_quotes, total: 6, tone: 'attention' },
	{ label: m.party_closed_quotes, total: 16, tone: 'critical' }
] as const;

export const partyTrends = [
	{
		label: m.party_commissions,
		total: 24,
		data: [3, 9, 11, 17, 15, 12, 10, 11, 19, 16, 20, 19, 23, 24]
	},
	{ label: m.quotes, total: 36, data: [2, 7, 5, 7, 14, 13, 8, 9, 11, 17, 18, 12, 10, 15] }
];
