import type { PartyRecord } from '../../types/party.js';

export type PartyDetailProps = {
	record: PartyRecord;
	records: readonly PartyRecord[];
	onBack: () => void;
};

export type PartyEditor =
	'info' | 'payment' | 'project' | 'documents' | 'remove' | 'delete' | 'merge';
