import type { PartyRecord } from '../../types/party.js';

export type NewPartyDialogProps = {
	onRegister: (party: PartyRecord) => void;
};
