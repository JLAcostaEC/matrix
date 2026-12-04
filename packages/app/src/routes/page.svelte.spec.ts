import * as m from '#lib/paraglide/messages.js';
import { Dashboard } from '#modules/dashboard/index.js';
import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';

it('shows all demo sales orders in the overview', async () => {
	await render(Dashboard);

	const orders = page.getByRole('table', { name: m.sales_orders() });
	await expect.element(orders.getByRole('row')).toHaveLength(5);
	await expect.element(orders.getByText('Comercial Duarte')).toBeVisible();
});
