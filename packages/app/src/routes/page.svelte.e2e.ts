import { expect, test, type Page } from '@playwright/test';

const email = 'erp@example.com';

async function signIn(page: Page) {
	await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
}

test('shows the login with two animated rings and keeps them still with reduced motion', async ({
	page
}) => {
	await page.setViewportSize({ width: 1280, height: 716 });
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Matrix ERP' })).toBeVisible();
	await expect(page.getByRole('navigation')).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Manual de usuario' })).toBeVisible();

	const card = page.getByRole('group', { name: 'Matrix ERP' });
	await expect(card).toHaveCSS('width', '384px');
	await expect(card).toHaveCSS('min-block-size', '332px');
	const emailInput = card.getByRole('textbox', { name: 'Correo electrónico' });
	const passwordInput = card.getByLabel('Contraseña', { exact: true });
	await expect(emailInput).toBeVisible();
	await expect(emailInput).not.toHaveAttribute('required');
	await expect(passwordInput).toBeVisible();
	await expect(passwordInput).not.toHaveAttribute('required');
	await expect(page.getByRole('button', { name: 'Iniciar sesión', exact: true })).toHaveCSS(
		'width',
		'272px'
	);
	await expect(page.getByRole('link', { name: 'Reportar un problema' })).toHaveAttribute(
		'href',
		'#'
	);
	await expect(page.getByText(/OverVisuals © \d{4}/)).toBeVisible();

	const rings = page.locator('.rings img');
	await expect(rings).toHaveCount(2);
	await expect(rings.first()).toHaveCSS('animation-play-state', 'running');
	await expect(rings.first()).not.toHaveCSS('animation-name', 'none');
	await expect(rings.last()).not.toHaveCSS('animation-name', 'none');
	const motion = await rings.evaluateAll((images) =>
		images.map((image) => {
			const [animation] = image.getAnimations();
			animation.pause();
			animation.currentTime = 0;
			const start = new DOMMatrixReadOnly(getComputedStyle(image).transform);
			animation.currentTime = Number(animation.effect?.getTiming().duration) * 0.3;
			const moved = new DOMMatrixReadOnly(getComputedStyle(image).transform);
			return {
				travel: Math.abs(moved.e - start.e),
				rotation: Math.abs(Math.atan2(moved.b, moved.a)),
				deformation: Math.abs(Math.hypot(moved.a, moved.b) - Math.hypot(moved.c, moved.d))
			};
		})
	);
	for (const ring of motion) {
		expect(ring.travel).toBeGreaterThan(15);
		expect(ring.travel).toBeLessThan(30);
		expect(ring.rotation).toBeGreaterThan(0.2);
		expect(ring.rotation).toBeLessThan(0.4);
		expect(ring.deformation).toBeGreaterThan(0.1);
		expect(ring.deformation).toBeLessThan(0.17);
	}
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(rings.first()).toHaveCSS('animation-name', 'none');
	await expect(rings.last()).toHaveCSS('animation-name', 'none');
});

test('opens the overview without an auth request and returns to login', async ({ page }) => {
	const authRequests: string[] = [];
	page.on('request', (request) => {
		if (new URL(request.url()).pathname.startsWith('/auth/v1/')) authRequests.push(request.url());
	});

	await page.goto('/');
	await signIn(page);
	await expect(page.getByRole('heading', { name: 'Resumen', exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Settings' }).click();
	await page.getByRole('menuitem', { name: 'Cerrar sesión' }).click();
	await expect(page.getByRole('heading', { name: 'Matrix ERP' })).toBeVisible();
	await expect(page.getByRole('navigation')).toHaveCount(0);
	expect(authRequests).toEqual([]);
});

test('animates screen and route changes while honoring reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.addInitScript(() => {
		// eslint-disable-next-line @typescript-eslint/unbound-method -- The wrapper forwards the element with call().
		const animate = Element.prototype.animate;
		Element.prototype.animate = function (this: Element, keyframes, options) {
			const boundary = this.getAttribute('data-ssgoi-transition');
			if (boundary) {
				const root = document.documentElement;
				root.dataset.animatedBoundaries = `${root.dataset.animatedBoundaries ?? ''} ${boundary}`;
			}
			return animate.call(this, keyframes, options);
		};
	});

	await page.goto('/');
	await signIn(page);
	const root = page.locator('html');
	await expect(root).toHaveAttribute('data-animated-boundaries', /\/app\/overview\b/);
	await expect(page.getByRole('heading', { name: 'Resumen', exact: true })).toBeVisible();

	const thirdParties = Promise.withResolvers<void>();
	await page.route('**/_app/immutable/chunks/*.js', async (route) => {
		const response = await route.fetch();
		if ((await response.text()).includes('/app/third-parties')) await thirdParties.promise;
		await route.fulfill({ response });
	});
	await page.evaluate(() => {
		const surface = document.querySelector('.fs-app-surface');
		if (!surface) throw new Error('App surface is missing');

		const root = document.documentElement;
		root.dataset.measureSurface = 'true';
		let overflow = 0;
		function sample() {
			if (!root.dataset.measureSurface || !surface?.isConnected) return;
			const frame = surface.getBoundingClientRect();
			for (const view of surface.querySelectorAll<HTMLElement>('[data-ssgoi-transition]')) {
				if (view.style.position !== 'absolute') continue;
				const rect = view.getBoundingClientRect();
				overflow = Math.max(overflow, frame.left - rect.left, rect.right - frame.right);
				root.dataset.surfaceOverflow = String(Math.round(overflow));
			}
			requestAnimationFrame(sample);
		}
		requestAnimationFrame(sample);
	});
	const navigation = page.getByRole('navigation');
	const surface = page.locator('.fs-app-surface');
	try {
		await navigation.getByRole('button', { name: 'Terceros', exact: true }).click();
		await expect(surface.getByRole('status', { name: 'Cargando Matrix ERP' })).toBeVisible();
	} finally {
		thirdParties.resolve();
	}
	await expect(page.getByRole('heading', { name: 'Terceros', exact: true })).toBeVisible();
	await expect(surface.locator('[data-ssgoi-transition="/app/loading"]')).toHaveCount(0);
	await root.evaluate((element) => delete element.dataset.measureSurface);
	await expect(root).toHaveAttribute('data-surface-overflow', '0');

	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.reload();
	await signIn(page);
	await expect(page.getByRole('heading', { name: 'Resumen', exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Settings' }).click();
	await page.getByRole('menuitem', { name: 'Cerrar sesión' }).click();
	await expect(page.getByRole('heading', { name: 'Matrix ERP' })).toBeVisible();
	await expect(page.locator('[data-ssgoi-transition="/app/overview"]')).toHaveCount(0);
	await expect(root).not.toHaveAttribute('data-animated-boundaries');

	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.evaluate(() => {
		const link = document.createElement('a');
		link.href = '/en';
		link.textContent = 'English';
		document.body.prepend(link);
	});
	await page.getByRole('link', { name: 'English', exact: true }).click();
	await expect(root).toHaveAttribute('lang', 'en');
	await expect(root).toHaveAttribute('data-animated-boundaries', /(?:^| )\/en\b/);
	await page.goBack();
	await expect(root).toHaveAttribute('lang', 'es');
});

test('previews the password change without an emailed link', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'He olvidado mi contraseña' }).click();
	await page.getByRole('textbox', { name: 'Correo electrónico' }).fill(email);
	await page.getByRole('button', { name: 'Simular cambio de contraseña' }).click();
	await expect(page.getByRole('navigation')).toHaveCount(0);
	await page.getByLabel('Nueva contraseña').fill('preview-password');
	await page.getByRole('button', { name: 'Guardar contraseña' }).click();
	await expect(page.getByRole('heading', { name: 'Resumen', exact: true })).toBeVisible();
});

test('shows the splash until the overview code is available', async ({ page }) => {
	const dashboard = Promise.withResolvers<void>();
	await page.route('**/_app/immutable/**/*.js', async (route) => {
		const response = await route.fetch();
		if ((await response.text()).includes('OV-001')) await dashboard.promise;
		await route.fulfill({ response });
	});

	try {
		await page.goto('/');
		await signIn(page);
		await expect(page.getByRole('status', { name: 'Cargando Matrix ERP' })).toBeVisible();
		await expect(
			page.locator('.matrix-titlebar').getByText('Matrix ERP', { exact: true })
		).toBeVisible();
		await expect(page.getByRole('navigation')).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Settings' })).toHaveCount(0);
	} finally {
		dashboard.resolve();
	}

	await expect(page.getByRole('heading', { name: 'Resumen', exact: true })).toBeVisible();
	await expect(page.getByRole('status', { name: 'Cargando Matrix ERP' })).toHaveCount(0);
});

test('loads the Spanish and English views from the production frontend', async ({ page }) => {
	await page.goto('/');
	await signIn(page);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Resumen');
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
	await expect(page.getByRole('img', { name: 'Análisis de ventas' })).toBeVisible();
	await expect(page.getByRole('table', { name: 'Órdenes de venta' })).toBeVisible();
	const panel = page.getByRole('navigation', { name: 'Navegación principal' });
	await panel.getByRole('button', { name: 'Cerrar panel' }).click();
	await expect(panel.getByRole('button', { name: 'Abrir panel' })).toBeVisible();

	await page
		.getByRole('radiogroup', { name: 'Idioma' })
		.getByRole('radio', { name: 'Inglés' })
		.check();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Overview');
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	await expect(page).toHaveURL(/\/en\/?$/);

	await page
		.getByRole('radiogroup', { name: 'Language' })
		.getByRole('radio', { name: 'Spanish' })
		.check();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Resumen');
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('the settings menu inherits Fluent colors in light and dark mode', async ({ page }) => {
	const trigger = page.getByRole('button', { name: 'Settings' });
	const item = page.getByRole('menuitem', { name: 'Preferences' });

	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme });
		await page.goto('/');
		await signIn(page);
		await trigger.click();
		await expect(item).toBeVisible();
		expect(
			await item.evaluate((element) => {
				const theme = getComputedStyle(document.documentElement);
				const menuItem = getComputedStyle(element);
				return ['--fs-text-primary', '--fs-subtle-fill-secondary'].every(
					(token) => menuItem.getPropertyValue(token) === theme.getPropertyValue(token)
				);
			})
		).toBe(true);
	}
});

test('suggests fruit in the title bar without filtering orders or third parties', async ({
	page
}) => {
	await page.goto('/');
	await signIn(page);

	const orders = page.getByRole('table', { name: 'Órdenes de venta' });
	const search = page.getByRole('combobox', { name: 'Buscar frutas' });
	await expect(orders.getByText('Comercial Duarte')).toBeVisible();
	await search.fill('Man');
	await page.getByRole('option', { name: 'Manzana' }).click();
	await expect(search).toHaveValue('Manzana');
	await expect(orders.getByText('Comercial Duarte')).toBeVisible();

	await page.getByRole('navigation').getByRole('button', { name: 'Terceros', exact: true }).click();
	await search.fill('Cer');
	await page.getByRole('option', { name: 'Cereza' }).click();
	const records = page.getByRole('table', { name: 'Registros', exact: true });
	await expect(records.getByText('OverVisuals SRL')).toBeVisible();
});

test('switches and persists the theme from the title bar', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/');
	await signIn(page);

	const root = page.locator('html');
	const theme = page.getByRole('radiogroup', { name: 'Tema' });
	const choose = (name: string) => theme.getByRole('radio', { name, exact: true });
	await expect(choose('Sistema')).toBeChecked();
	await expect(root).toHaveCSS('color-scheme', 'light');

	await choose('Oscuro').focus();
	await choose('Oscuro').press('Space');
	await expect(choose('Oscuro')).toBeChecked();
	await expect(root).toHaveCSS('color-scheme', 'dark');
	await expect(root).toHaveClass(/\bdark\b/);

	await page.reload();
	await expect(root).toHaveCSS('color-scheme', 'dark');
	await signIn(page);
	await expect(choose('Oscuro')).toBeChecked();
	await choose('Claro').focus();
	await choose('Claro').press('Space');
	await expect(root).toHaveCSS('color-scheme', 'light');

	await choose('Sistema').focus();
	await choose('Sistema').press('Space');
	await expect(choose('Sistema')).toBeChecked();
	await page.emulateMedia({ colorScheme: 'dark' });
	await expect(root).toHaveCSS('color-scheme', 'dark');
});

test('registers a supplier from the third-parties dashboard', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await signIn(page);
	await expect(page.locator('.matrix-titlebar').getByText('John Doe')).toBeVisible();
	const nav = page.getByRole('navigation');
	await nav.getByRole('button', { name: 'Terceros', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Terceros', exact: true })).toBeVisible();
	const records = page.getByRole('table', { name: 'Registros', exact: true });
	await expect(records.getByText('OverVisuals SRL')).toBeVisible();

	const trigger = page.getByRole('button', { name: 'Nuevo Tercero' });
	await trigger.click();
	const dialog = page.getByRole('dialog', { name: 'Nuevo Tercero' });
	const name = dialog.getByRole('textbox', { name: 'Nombre del tercero' });
	await expect(dialog).toBeVisible();
	await expect(dialog.getByText('Métodos de pago del proveedor', { exact: true })).toHaveCount(0);
	await dialog.locator('summary').filter({ hasText: 'Datos básicos del tercero' }).click();
	await expect(name).toBeHidden();
	await dialog.getByRole('button', { name: 'Registrar' }).click();
	await expect(dialog.getByRole('alert')).toHaveText('Revisa los campos marcados.');
	await expect(name).toBeFocused();
	await name.fill('Distribuidora Atlántico');
	await dialog.getByRole('textbox', { name: 'Pasaporte' }).fill('P-2047');
	await dialog.getByRole('textbox', { name: 'Estado o provincia' }).fill('Distrito Nacional');
	await dialog.getByRole('textbox', { name: 'Ciudad' }).fill('Santo Domingo');
	await dialog.getByRole('textbox', { name: 'Código postal' }).fill('10101');
	await dialog.getByRole('combobox', { name: 'Tipo de tercero' }).selectOption('supplier');
	await dialog.getByRole('button', { name: 'Agregar otra cuenta' }).click();
	await dialog.getByRole('button', { name: 'Agregar otra cuenta' }).click();
	await dialog.getByRole('button', { name: 'Eliminar cuenta' }).last().click();
	await dialog.getByRole('combobox', { name: 'Banco' }).selectOption('popular');
	await dialog.getByRole('combobox', { name: 'Tipo de cuenta' }).selectOption('checking');
	await dialog.getByRole('textbox', { name: 'Número de cuenta' }).fill('000012345');
	await dialog.getByRole('textbox', { name: 'Correo de la cuenta' }).fill('cuentas@example.com');
	const attachments = dialog.locator('input[type="file"][multiple]');
	await attachments.setInputFiles({
		name: 'archivo.exe',
		mimeType: 'application/octet-stream',
		buffer: Buffer.from('unsupported')
	});
	await expect(dialog.getByText('Selecciona un archivo compatible de hasta 50 MB.')).toBeVisible();
	await attachments.setInputFiles({
		name: 'acuerdo.pdf',
		mimeType: 'application/pdf',
		buffer: Buffer.from('%PDF-1.4')
	});
	await expect(dialog.getByText(/acuerdo\.pdf/)).toBeVisible();
	await dialog.getByRole('button', { name: 'Registrar' }).click();
	await expect(dialog).toBeHidden();
	await expect(trigger).toBeFocused();
	const newRow = records.getByRole('row').filter({ hasText: 'Distribuidora Atlántico' });
	await expect(newRow).toContainText('Proveedor');
	await expect(newRow).toContainText('P-2047');

	await nav.getByRole('button', { name: 'Resumen', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Resumen', exact: true })).toBeVisible();
	await nav.getByRole('button', { name: 'Terceros', exact: true }).click();
	await expect(newRow).toBeVisible();
	await expect(records.getByText('OverVisuals SRL')).toBeVisible();
	await trigger.click();
	await expect(dialog.getByRole('textbox', { name: 'Nombre del tercero' })).toHaveValue('');
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
});

test('views and updates a third party through its tabs', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await signIn(page);
	await page.getByRole('navigation').getByRole('button', { name: 'Terceros', exact: true }).click();
	const records = page.getByRole('table', { name: 'Registros', exact: true });
	const party = records.getByRole('row').filter({ hasText: 'OverVisuals SRL' });
	await party.getByRole('cell').first().click();

	const tabs = page.getByRole('tablist', { name: 'Secciones del tercero' });
	await expect(tabs).toHaveCSS('padding-bottom', '2px');
	await expect(tabs).toHaveCSS('margin-bottom', '-2px');
	await expect(tabs.getByRole('tab')).toHaveText([
		'Información',
		'Contactos',
		'Formas de pago',
		'Documentos',
		'Proyectos',
		'Configuración'
	]);
	await expect(page.getByRole('heading', { name: 'OverVisuals SRL' })).toBeVisible();
	await page.getByRole('button', { name: 'Editar tercero' }).click();
	const edit = page.getByRole('dialog', { name: 'Editar tercero' });
	await edit.getByRole('textbox', { name: 'Naturaleza' }).fill('Grupo comercial');
	await edit.getByRole('button', { name: 'Guardar cambios' }).click();
	await expect(page.getByText('Grupo comercial', { exact: true }).first()).toBeVisible();

	await tabs.getByRole('tab', { name: 'Contactos' }).click();
	await page.getByRole('button', { name: 'Añadir contacto' }).click();
	const contact = page.getByRole('dialog', { name: 'Contactos del tercero' });
	await contact.getByRole('textbox', { name: 'Nombre del contacto' }).fill('Ana Torres');
	await contact.getByRole('textbox', { name: 'Correo' }).fill('ana@example.com');
	await contact.getByRole('textbox', { name: 'Teléfono' }).fill('8095550100');
	await contact.getByRole('button', { name: 'Registrar' }).click();
	await expect(contact).toBeHidden();
	await expect(page.getByRole('row').filter({ hasText: 'Ana Torres' })).toBeVisible();

	await tabs.getByRole('tab', { name: 'Formas de pago' }).click();
	await expect(page.getByRole('cell', { name: 'CHASUS33' })).toBeVisible();
	await tabs.getByRole('tab', { name: 'Documentos' }).click();
	await page.getByRole('button', { name: 'Añadir documentos' }).click();
	const upload = page.getByRole('dialog', { name: 'Añadir documentos' });
	await upload.locator('input[type="file"]').setInputFiles({
		name: 'cotizacion.pdf',
		mimeType: 'application/pdf',
		buffer: Buffer.from('%PDF-1.4')
	});
	await upload.getByRole('button', { name: 'Guardar cambios' }).click();
	await expect(page.getByRole('cell', { name: 'cotizacion.pdf', exact: true })).toBeVisible();

	await tabs.getByRole('tab', { name: 'Proyectos' }).click();
	await expect(page.getByRole('progressbar', { name: 'Proyecto #1', exact: true })).toBeVisible();
	await tabs.getByRole('tab', { name: 'Configuración' }).click();
	const sms = page.getByRole('switch', { name: 'Enviar SMS' });
	await sms.click();
	await expect(sms).toBeChecked();

	await page
		.getByRole('navigation', { name: 'Terceros', exact: true })
		.getByRole('button', { name: 'Terceros', exact: true })
		.click();
	await party.getByRole('cell').first().click();
	await tabs.getByRole('tab', { name: 'Contactos' }).click();
	await expect(page.getByRole('row').filter({ hasText: 'Ana Torres' })).toBeVisible();

	await page.setViewportSize({ width: 520, height: 820 });
	await tabs.getByRole('tab', { name: 'Configuración' }).click();
	await expect(sms).toBeChecked();
	const surface = page.locator('.fs-app-surface');
	await expect.poll(() => surface.evaluate((element) => element.scrollLeft)).toBe(0);
});
