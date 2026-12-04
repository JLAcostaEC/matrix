import type { OAuthHelpers } from '@cloudflare/workers-oauth-provider';

export interface BridgeEnv {
	BRIDGE_ORIGIN?: string;
	OAUTH_KV?: KVNamespace;
	OAUTH_PROVIDER?: OAuthHelpers;
	MCP_BACKEND?: Fetcher;
	SUPABASE_URL?: string;
	SUPABASE_KEY?: string;
}
