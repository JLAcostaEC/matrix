import { env, waitUntil } from 'cloudflare:workers';
import type { OAuthHelpers } from '@cloudflare/workers-oauth-provider';
import { text } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { createOAuthProvider } from '#lib/server/oauth.js';
import type { BridgeEnv } from '#lib/server/types.js';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';

export const handle: Handle = async ({ event, resolve }) => {
	const bindings: BridgeEnv = env;
	event.locals.bindings = bindings;
	event.locals.oauthHeaders = new Headers();

	const renderPage = async (oauth?: OAuthHelpers) => {
		event.locals.oauth = oauth;
		if (
			!['GET', 'HEAD', 'OPTIONS'].includes(event.request.method) &&
			event.request.headers.get('origin') !== event.url.origin
		) {
			return text('Cross-site form submission', { status: 403 });
		}

		const response = await paraglideMiddleware(event.request, ({ request, locale }) =>
			resolve(
				{ ...event, request },
				{
					transformPageChunk: ({ html }) =>
						html.replace(
							'<html lang="es" dir="ltr">',
							`<html lang="${locale}" dir="${getTextDirection(locale)}">`
						)
				}
			)
		);
		if (event.route.id !== '/authorize') return response;

		const page = new Response(response.body, response);
		for (const [name, value] of event.locals.oauthHeaders) {
			if (name !== 'set-cookie') page.headers.set(name, value);
		}
		for (const cookie of event.locals.oauthHeaders.getSetCookie()) {
			page.headers.append('set-cookie', cookie);
		}
		page.headers.set('cache-control', 'no-store');
		page.headers.set('referrer-policy', 'same-origin');
		page.headers.set('x-frame-options', 'DENY');
		return page;
	};

	const origin = bindings.BRIDGE_ORIGIN;
	if (!origin || !bindings.OAUTH_KV) {
		return event.route.id ? renderPage() : text('OAuth unavailable', { status: 503 });
	}
	if (event.url.origin !== origin) return text('Invalid bridge origin', { status: 400 });
	const requestOrigin = event.request.headers.get('origin');
	if (event.url.pathname === '/mcp' && requestOrigin && requestOrigin !== origin) {
		return new Response(null, { status: 403 });
	}
	const provider = await createOAuthProvider(origin, renderPage);
	// The adapter exposes waitUntil in hooks. The OAuth provider adds its request-local auth fields.
	const context = { waitUntil } as ExecutionContext;
	return provider.fetch(event.request, { ...bindings, OAUTH_KV: bindings.OAUTH_KV }, context);
};
