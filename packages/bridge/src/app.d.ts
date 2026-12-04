import type { OAuthHelpers } from '@cloudflare/workers-oauth-provider';
import type { BridgeEnv } from '#lib/server/types.js';

declare global {
	namespace App {
		interface Locals {
			bindings: BridgeEnv;
			oauth?: OAuthHelpers;
			oauthHeaders: Headers;
		}
	}
}

export {};
