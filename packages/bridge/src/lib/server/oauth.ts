import type { OAuthHelpers, OAuthResourceAuth } from '@cloudflare/workers-oauth-provider';
import type { BridgeEnv } from './types';

export const mcpScope = 'mcp:access';

export async function createOAuthProvider(
	origin: string,
	renderPage: (oauth?: OAuthHelpers) => Promise<Response>
) {
	// SvelteKit analyzes the routes in Node before emitting the Worker bundle.
	const { OAuthProvider, insufficientScope } = await import('@cloudflare/workers-oauth-provider');
	return new OAuthProvider<BridgeEnv>({
		apiRoute: '/mcp',
		authorizeEndpoint: '/authorize',
		tokenEndpoint: '/oauth/token',
		clientRegistrationEndpoint: '/oauth/register',
		clientIdMetadataDocumentEnabled: true,
		accessTokenTTL: 900,
		refreshTokenTTL: 86400,
		scopesSupported: [mcpScope],
		requiredScopes: [mcpScope],
		resourceMetadata: {
			resource: new URL('/mcp', origin).href,
			authorization_servers: [origin]
		},
		defaultHandler: { fetch: (_request, env) => renderPage(env.OAUTH_PROVIDER) },
		apiHandler: {
			async fetch(request, env, context) {
				const auth = (context as typeof context & { auth: OAuthResourceAuth }).auth;
				if (!auth.scope.includes(mcpScope)) return insufficientScope(auth, [mcpScope]);
				if (new URL(request.url).pathname !== '/mcp') return new Response(null, { status: 404 });
				if (!auth.userId || !env.MCP_BACKEND) return new Response(null, { status: 503 });

				const headers = new Headers({ 'x-matrix-user-id': auth.userId });
				for (const [name, value] of request.headers) {
					if (
						name.startsWith('mcp-') ||
						['accept', 'content-type', 'last-event-id'].includes(name)
					) {
						headers.set(name, value);
					}
				}

				const response = await env.MCP_BACKEND.fetch('https://mcp.internal/mcp', {
					method: request.method,
					headers,
					body: request.body,
					redirect: 'manual'
				});
				if (response.status >= 300 && response.status < 400) {
					return new Response(null, { status: 502 });
				}
				const result = new Response(response.body, response);
				result.headers.delete('set-cookie');
				result.headers.set('cache-control', 'no-store');
				return result;
			}
		}
	});
}
