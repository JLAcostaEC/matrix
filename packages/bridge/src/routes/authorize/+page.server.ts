import { error, fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { mcpScope } from '#lib/server/oauth.js';
import { createSupabaseClient, getBridgeSession } from '#lib/server/supabase.js';
import * as m from '#lib/paraglide/messages.js';
import type { Actions, PageServerLoad } from './$types';

async function getAuthorization(event: RequestEvent) {
	const { oauth } = event.locals;
	if (!oauth) error(503, m.auth_unavailable());

	try {
		const request = await oauth.parseAuthRequest(new Request(event.url));
		if (request.scope.length === 0) request.scope = [mcpScope];
		const details = await oauth.describeConsent(request);
		return { oauth, request, details };
	} catch (cause) {
		const { AuthorizationError, CimdFetchError } =
			await import('@cloudflare/workers-oauth-provider');
		if (cause instanceof AuthorizationError && cause.redirectTo) redirect(303, cause.redirectTo);
		if (cause instanceof AuthorizationError || cause instanceof CimdFetchError) {
			error(400, m.invalid_authorization());
		}
		throw cause;
	}
}

export const load: PageServerLoad = async (event) => {
	const { oauth, request, details } = await getAuthorization(event);
	const { user, requiresMfa, totpFactor } = await getBridgeSession(createSupabaseClient(event));
	if (!user || requiresMfa) {
		return { details, consent: null, email: null, requiresMfa, hasTotp: Boolean(totpFactor) };
	}

	const consent = await oauth.beginConsent(request);
	event.locals.oauthHeaders = consent.headers;
	return {
		details,
		consent: consent.handle,
		email: user.email ?? null,
		requiresMfa,
		hasTotp: false
	};
};

export const actions = {
	default: async (event) => {
		const form = await event.request.formData();
		const decision = form.get('decision');
		const returnTo = event.url.pathname + event.url.search;
		if (decision === 'login') {
			await getAuthorization(event);
			const email = form.get('email');
			const password = form.get('password');
			if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
				return fail(400, { message: m.login_failed() });
			}
			const { error: signInError } = await createSupabaseClient(event).auth.signInWithPassword({
				email: email.trim(),
				password
			});
			if (signInError) return fail(400, { message: m.login_failed() });
			redirect(303, returnTo);
		}

		if (decision === 'verify') {
			await getAuthorization(event);
			const supabase = createSupabaseClient(event);
			const { requiresMfa, totpFactor } = await getBridgeSession(supabase);
			const code = form.get('code');
			if (!requiresMfa || !totpFactor || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
				return fail(400, { message: m.verification_failed() });
			}
			const { error: verificationError } = await supabase.auth.mfa.challengeAndVerify({
				factorId: totpFactor,
				code
			});
			if (verificationError) return fail(400, { message: m.verification_failed() });
			redirect(303, returnTo);
		}

		const { oauth } = event.locals;
		if (!oauth) error(503, m.auth_unavailable());
		const handle = form.get('handle');
		if (typeof handle !== 'string' || (decision !== 'approve' && decision !== 'deny')) {
			return fail(400, { message: m.invalid_authorization() });
		}
		const { user, requiresMfa } = await getBridgeSession(createSupabaseClient(event));
		if (!user) return fail(401, { message: m.session_expired() });
		if (requiresMfa) return fail(403, { message: m.verify_identity() });

		try {
			if (decision === 'deny') {
				const denied = await oauth.denyConsent(event.request, handle);
				event.locals.oauthHeaders = denied.headers;
				redirect(303, denied.redirectTo);
			}
			const approved = await oauth.approveConsent(event.request, handle);
			event.locals.oauthHeaders = approved.headers;
			const { redirectTo } = await oauth.completeAuthorization({
				request: approved.request,
				userId: user.id,
				metadata: {},
				scope: approved.request.scope,
				props: {}
			});
			redirect(303, redirectTo);
		} catch (cause) {
			const { AuthorizationError } = await import('@cloudflare/workers-oauth-provider');
			if (cause instanceof AuthorizationError) {
				return fail(400, { message: m.invalid_authorization() });
			}
			throw cause;
		}
	}
} satisfies Actions;
