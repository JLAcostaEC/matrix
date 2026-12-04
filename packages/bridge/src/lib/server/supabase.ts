import { createServerClient } from '@supabase/ssr';
import { error, type RequestEvent } from '@sveltejs/kit';
import * as m from '#lib/paraglide/messages.js';

export function createSupabaseClient({ locals, cookies }: RequestEvent) {
	const { SUPABASE_URL, SUPABASE_KEY } = locals.bindings;
	if (!SUPABASE_URL || !SUPABASE_KEY) error(503, m.auth_unavailable());

	return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
		cookieOptions: { name: 'matrix-bridge-session', path: '/', httpOnly: true },
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (values) => {
				for (const { name, value, options } of values) {
					cookies.set(name, value, { ...options, path: '/', httpOnly: true });
				}
			}
		}
	});
}

export async function getBridgeSession(supabase: ReturnType<typeof createSupabaseClient>) {
	const { data } = await supabase.auth.getUser();
	const user = data.user;
	const factors = user?.factors?.filter(({ status }) => status === 'verified') ?? [];
	if (!user || !factors.length) return { user, requiresMfa: false, totpFactor: null };

	const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
	return {
		user,
		requiresMfa: assurance?.currentLevel !== 'aal2',
		totpFactor: factors.find(({ factor_type }) => factor_type === 'totp')?.id ?? null
	};
}
