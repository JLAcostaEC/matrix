<script lang="ts">
	import { Button, Label, TextBox } from 'fluentui-svelte';
	import * as m from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<h1>{data.consent ? m.authorize() : data.requiresMfa ? m.verify_identity() : m.sign_in()}</h1>
<p>{m.requested_by({ client: data.details.clientName })}</p>
{#if data.details.clientDomain}
	<p>{m.publisher({ domain: data.details.clientDomain })}</p>
{:else}
	<p>{m.unverified_publisher()}</p>
{/if}
<p>{m.redirect_host({ host: data.details.redirectHost })}</p>
{#if data.details.redirectIsLoopback}
	<p><strong>{m.local_client()}</strong></p>
{/if}

{#if form?.message}
	<p role="alert">{form.message}</p>
{/if}

{#if data.consent}
	{#if data.email}
		<p>{m.signed_in_as({ email: data.email })}</p>
	{/if}
	<h2>{m.permissions()}</h2>
	<ul>
		{#each data.details.scope as scope (scope)}
			<li>{m.mcp_access()} <code>{scope}</code></li>
		{/each}
	</ul>
	<form method="POST" class="decisions">
		<input type="hidden" name="handle" value={data.consent} />
		<Button type="submit" name="decision" value="approve">{m.approve()}</Button>
		<Button type="submit" name="decision" value="deny" appearance="subtle">{m.deny()}</Button>
	</form>
{:else if data.requiresMfa}
	{#if data.hasTotp}
		<form method="POST" class="credentials">
			<input type="hidden" name="decision" value="verify" />
			<div>
				<Label for="code" label={m.authenticator_code()} />
				<TextBox
					id="code"
					name="code"
					inputmode="numeric"
					autocomplete="one-time-code"
					pattern="[0-9]{6}"
					required
					hideActionButtons
					placeholder=""
				/>
			</div>
			<Button type="submit">{m.verify()}</Button>
		</form>
	{:else}
		<p role="alert">{m.unsupported_factor()}</p>
	{/if}
{:else}
	<form method="POST" class="credentials">
		<input type="hidden" name="decision" value="login" />
		<div>
			<Label for="email" label={m.email()} />
			<TextBox
				id="email"
				name="email"
				type="email"
				autocomplete="username"
				required
				hideActionButtons
				placeholder=""
			/>
		</div>
		<div>
			<Label for="password" label={m.password()} />
			<TextBox
				id="password"
				name="password"
				type="password"
				autocomplete="current-password"
				required
				hideActionButtons
				placeholder=""
			/>
		</div>
		<Button type="submit">{m.sign_in()}</Button>
	</form>
{/if}

<style>
	h2 {
		margin-bottom: 0;
		font-size: 1.25rem;
		font-weight: 600;
		line-height: 1.75rem;
	}

	ul {
		margin-top: 4px;
		padding-inline-start: 20px;
	}

	.credentials {
		display: grid;
		gap: 24px;
		margin-top: 24px;
	}

	.credentials > div {
		display: grid;
		gap: 8px;
	}

	.decisions {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 8px;
		margin-top: 24px;
	}
</style>
