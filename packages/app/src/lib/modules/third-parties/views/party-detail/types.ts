import type { PartyRecord } from '../../types/party.js';

export type PartyDetailProps = {
	record: PartyRecord;
	records: PartyRecord[];
	onChange: (records: PartyRecord[]) => void;
	onBack: () => void;
};

export type PartyEditor =
	'info' | 'payment' | 'project' | 'documents' | 'remove' | 'delete' | 'merge';

export type PartyRemoval = {
	name: string;
	run: () => void;
};
