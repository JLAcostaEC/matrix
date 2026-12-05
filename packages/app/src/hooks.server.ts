import type { Handle } from '@sveltejs/kit/hooks';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';

export const handle: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) =>
		resolve(
			{ ...event, request },
			{
				transformPageChunk: ({ html }) =>
					html.replace(
						'<html lang="es" dir="ltr" data-overlayscrollbars-initialize>',
						`<html lang="${locale}" dir="${getTextDirection(locale)}" data-overlayscrollbars-initialize>`
					)
			}
		)
	);
