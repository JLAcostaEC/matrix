import { expect, it } from 'vitest';
import { reroute } from './hooks';

it('routes both locales to the same SvelteKit page', () => {
	expect(reroute({ url: new URL('http://localhost/'), fetch })).toBe('/');
	expect(reroute({ url: new URL('http://localhost/en/'), fetch })).toBe('/');
});
