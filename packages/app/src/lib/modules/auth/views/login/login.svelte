<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { APP_NAME } from '#shared/utils/constants.js';
	import { Button, Card, Divider, Hyperlink, TextBox } from 'fluentui-svelte';
	import ring from '../../assets/login-ring.svg';

	let { onContinue }: { onContinue: () => void } = $props();
	let mode = $state<'signIn' | 'reset' | 'change'>('signIn');

	function toggleReset() {
		mode = mode === 'signIn' ? 'reset' : 'signIn';
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (mode === 'reset') {
			mode = 'change';
			return;
		}

		onContinue();
	}
</script>

<main class="login" aria-labelledby="login-title" data-ssgoi-transition="/app/login">
	<div class="rings" aria-hidden="true">
		<img class="ring ring-first" src={ring} alt="" />
		<img class="ring ring-second" src={ring} alt="" />
	</div>

	<Card class="login-card" orientation="vertical" aria-labelledby="login-title">
		<h2 id="login-title">{APP_NAME}</h2>
		<p class="intro">
			{mode === 'change'
				? m.auth_change_intro()
				: mode === 'reset'
					? m.auth_reset_intro()
					: m.auth_sign_in_intro()}
		</p>

		<form onsubmit={submit}>
			{#if mode !== 'change'}
				<TextBox
					type="email"
					hideActionButtons
					autocomplete="username"
					placeholder={m.auth_email()}
					aria-label={m.auth_email()}
					required={mode === 'reset'}
				/>
			{/if}

			{#if mode !== 'reset'}
				{@const label = mode === 'change' ? m.auth_new_password() : m.auth_password()}
				<TextBox
					type="password"
					hideActionButtons
					autocomplete={mode === 'change' ? 'new-password' : 'current-password'}
					placeholder={label}
					aria-label={label}
					required={mode === 'change'}
				/>
			{/if}

			<Button class="login-submit" appearance="accent" type="submit">
				{mode === 'change'
					? m.auth_save_password()
					: mode === 'reset'
						? m.auth_preview_password_change()
						: m.auth_sign_in()}
			</Button>
		</form>

		{#if mode !== 'change'}
			<Button class="login-reset" appearance="subtle" onclick={toggleReset}>
				{mode === 'reset' ? m.auth_back() : m.auth_forgot_password()}
			</Button>
		{/if}

		<footer class="login-footer">
			<div class="support">
				<Hyperlink class="login-report" href="#">
					{m.auth_report_issue()}
				</Hyperlink>
				<Divider vertical />
				<Hyperlink class="login-report" href="/#" target="_blank" rel="noopener noreferrer">
					{m.auth_user_guide_link()}
				</Hyperlink>
			</div>
			<small>OverVisuals © 2026</small>
		</footer>
	</Card>
</main>

<style>
	.login {
		position: relative;
		isolation: isolate;
		flex: 1 1 auto;
		min-block-size: 0;
		display: grid;
		place-items: center;
		overflow: auto;
		padding: 16px 20px 46px;
	}

	.rings {
		position: absolute;
		z-index: -1;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}

	.ring {
		position: absolute;
		inset-block-start: max(50%, 128px);
		inset-inline-start: 50%;
		inline-size: clamp(396px, 42vw, 608px);
		max-inline-size: none;
		filter: brightness(1.25);
	}

	.ring-first {
		transform: translateX(-57%);
		animation: drift-first 11s ease-in-out infinite;
	}

	.ring-second {
		transform: translate(-43%, 4%);
		animation: drift-second 13s ease-in-out infinite;
	}

	@keyframes drift-first {
		0%,
		100% {
			transform: translateX(-57%) rotate(0deg) scale(1);
		}
		30% {
			transform: translate(-61%, -4%) rotate(-18deg) scale(1.07, 0.92);
		}
		68% {
			transform: translate(-55%, 3%) rotate(15deg) scale(0.94, 1.08);
		}
	}

	@keyframes drift-second {
		0%,
		100% {
			transform: translate(-43%, 4%) rotate(0deg) scale(1);
		}
		27% {
			transform: translate(-38%, 6%) rotate(20deg) scale(1.08, 0.93);
		}
		63% {
			transform: translate(-46%, -2%) rotate(-16deg) scale(0.93, 1.07);
		}
	}

	.login :global(.login-card) {
		inline-size: min(100%, 24rem);
		min-block-size: 332px;
		box-sizing: border-box;
		align-items: center;
		padding: 20px 16px;
		text-align: center;
		--fs-card-background-default: light-dark(#fcebed, #35171c);
	}

	.intro {
		margin: 0;
		font-size: 11px;
		line-height: 16px;
		color: var(--fs-text-secondary);
		margin-block-start: 18px;
	}

	form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 15px;
		inline-size: min(100%, 272px);
		margin-block-start: 17px;
	}

	form :global(.fs-textbox input),
	.login :global(.login-submit),
	.login :global(.login-reset) {
		font-size: 11px;
		line-height: 16px;
	}

	.login :global(.login-reset) {
		min-block-size: 26px;
		margin-block-start: 13px;
		padding-block: 0;
		color: light-dark(#660813, #f3b5bd);
	}

	.login-footer {
		inline-size: 100%;
		margin-block-start: auto;
		padding-block-start: 24px;
		font-size: 11px;
		line-height: 16px;
	}

	.support {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.support :global(.login-report) {
		padding: 0 12px;
		color: var(--fs-text-primary);
	}

	.support :global(.login-report:hover) {
		text-decoration: underline;
	}

	.login-footer small {
		display: block;
		margin-block-start: 14px;
		font: inherit;
		color: var(--fs-text-tertiary);
	}

	@media (prefers-reduced-motion: reduce) {
		.ring {
			animation: none;
		}
	}
</style>
