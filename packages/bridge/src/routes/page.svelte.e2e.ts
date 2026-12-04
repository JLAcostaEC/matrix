import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { expect, test } from '@playwright/test';

test('renders Spanish and English on the built Worker', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Matrix Bridge' })).toBeVisible();
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
	await expect(page.getByText('Conecta tu cliente MCP', { exact: false })).toBeVisible();

	await page.goto('/en');
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	await expect(
		page.getByText('Connect your Matrix ERP MCP client', { exact: false })
	).toBeVisible();
});

test('authenticates through Supabase and issues a resource-bound MCP token', async ({
	page,
	request,
	baseURL
}) => {
	const origin = new URL(baseURL!).origin;
	const resource = origin + '/mcp';
	const callback = origin + '/callback';
	const access = await request.get(resource);
	expect(access.status()).toBe(401);
	expect(access.headers()['www-authenticate']).toContain(
		'/.well-known/oauth-protected-resource/mcp'
	);
	const metadata = await request.get('/.well-known/oauth-protected-resource/mcp');
	expect(await metadata.json()).toMatchObject({ resource, authorization_servers: [origin] });
	const foreignOrigin = await request.get(resource, {
		headers: { origin: 'https://foreign.example' }
	});
	expect(foreignOrigin.status()).toBe(403);

	const registration = await request.post('/oauth/register', {
		data: {
			client_name: 'Matrix MCP Test',
			redirect_uris: [callback],
			token_endpoint_auth_method: 'none',
			grant_types: ['authorization_code', 'refresh_token'],
			response_types: ['code']
		}
	});
	expect(registration.status()).toBe(201);
	const { client_id: clientId } = (await registration.json()) as { client_id: string };
	const verifier = randomBytes(32).toString('base64url');
	const authorize = new URL('/authorize', origin);
	authorize.search = new URLSearchParams({
		client_id: clientId,
		redirect_uri: callback,
		response_type: 'code',
		code_challenge_method: 'S256',
		code_challenge: createHash('sha256').update(verifier).digest('base64url'),
		resource,
		scope: 'mcp:access',
		state: 'matrix-test'
	}).toString();

	const rejected = await request.post(authorize.href, {
		headers: { origin: 'https://foreign.example' },
		form: { decision: 'login' }
	});
	expect(rejected.status()).toBe(403);

	const user = {
		id: 'e714e43f-d484-4b26-aba9-2d68a4642d20',
		email: 'erp@example.com',
		aud: 'authenticated',
		role: 'authenticated'
	};
	const expiry = Math.floor(Date.now() / 1000) + 3600;
	const jwt = [
		{ alg: 'HS256', typ: 'JWT' },
		{ sub: user.id, exp: expiry, aal: 'aal1' }
	]
		.map((part) => Buffer.from(JSON.stringify(part)).toString('base64url'))
		.concat('dGVzdA')
		.join('.');
	const supabase = createServer((req, res) => {
		res.setHeader('content-type', 'application/json');
		if (req.url === '/auth/v1/token?grant_type=password' && req.method === 'POST') {
			res.end(
				JSON.stringify({
					user,
					access_token: jwt,
					refresh_token: 'test-refresh',
					token_type: 'bearer',
					expires_in: 3600,
					expires_at: expiry
				})
			);
		} else if (req.url === '/auth/v1/user' && req.headers.authorization === 'Bearer ' + jwt) {
			res.end(JSON.stringify(user));
		} else {
			res.writeHead(404).end('{}');
		}
	});
	await new Promise<void>((resolve, reject) => {
		supabase.once('error', reject);
		supabase.listen(4175, '127.0.0.1', resolve);
	});
	try {
		const loginPage = await page.goto(authorize.href);
		expect(loginPage?.ok()).toBeTruthy();
		await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
		await page.getByLabel('Correo electrónico').fill(user.email);
		await page.getByLabel('Contraseña').fill('test-password');
		await page.getByRole('button', { name: 'Iniciar sesión' }).click();
		await expect(page.getByRole('heading', { name: 'Autorizar acceso' })).toBeVisible();
		await expect(page.getByText(user.email, { exact: false })).toBeVisible();
		await page.getByRole('button', { name: 'Permitir' }).click();
		await page.waitForURL(callback + '?**');
		const params = new URL(page.url()).searchParams;
		expect(params.get('state')).toBe('matrix-test');
		const code = params.get('code');
		expect(code).toBeTruthy();

		const form = {
			grant_type: 'authorization_code',
			client_id: clientId,
			code: code!,
			code_verifier: verifier,
			redirect_uri: callback,
			resource
		};
		const token = await request.post('/oauth/token', { form });
		expect(token.ok()).toBeTruthy();
		const { access_token: accessToken } = (await token.json()) as { access_token: string };
		const connected = await request.get(resource, {
			headers: { authorization: 'Bearer ' + accessToken }
		});
		// Authentication succeeds. This local Worker has no private MCP backend.
		expect(connected.status()).toBe(503);

		const replay = await request.post('/oauth/token', { form });
		expect(await replay.json()).toMatchObject({ error: 'invalid_grant' });
	} finally {
		await new Promise<void>((resolve) => supabase.close(() => resolve()));
	}
});
