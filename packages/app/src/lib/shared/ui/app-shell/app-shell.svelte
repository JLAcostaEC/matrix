<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { APP_NAME } from '#lib/shared/utils/constants.js';
	import * as m from '#lib/paraglide/messages.js';
	import { getLocale, isLocale, localizeUrl } from '#lib/paraglide/runtime.js';
	import { isTauri } from '@tauri-apps/api/core';
	import { getCurrentWindow } from '@tauri-apps/api/window';
	import {
		AppSurface,
		AppWindow,
		AutoSuggestBox,
		AutoSuggestBoxOption,
		Avatar,
		Button,
		Menu,
		MenuItem,
		MenuList,
		MenuPopover,
		MenuTrigger,
		SegmentedControl,
		SegmentedControlItem,
		SideNav,
		SideNavItem,
		ScrollBar,
		TitleBar,
		TitleBarLeftControls,
		TitleBarRightControls
	} from 'fluentui-svelte';
	import BoxRegular from 'fluentui-icons-svelte/BoxRegular.svelte';
	import BuildingBankRegular from 'fluentui-icons-svelte/BuildingBankRegular.svelte';
	import CalculatorRegular from 'fluentui-icons-svelte/CalculatorRegular.svelte';
	import DesktopRegular from 'fluentui-icons-svelte/DesktopRegular.svelte';
	import FolderRegular from 'fluentui-icons-svelte/FolderRegular.svelte';
	import HomeFilled from 'fluentui-icons-svelte/HomeFilled.svelte';
	import PanelLeftContractRegular from 'fluentui-icons-svelte/PanelLeftContractRegular.svelte';
	import PeopleTeamRegular from 'fluentui-icons-svelte/PeopleTeamRegular.svelte';
	import PersonRegular from 'fluentui-icons-svelte/PersonRegular.svelte';
	import QuestionCircleRegular from 'fluentui-icons-svelte/QuestionCircleRegular.svelte';
	import ReceiptRegular from 'fluentui-icons-svelte/ReceiptRegular.svelte';
	import SearchRegular from 'fluentui-icons-svelte/SearchRegular.svelte';
	import SettingsRegular from 'fluentui-icons-svelte/SettingsRegular.svelte';
	import WalletRegular from 'fluentui-icons-svelte/WalletRegular.svelte';
	import WeatherMoonRegular from 'fluentui-icons-svelte/WeatherMoonRegular.svelte';
	import WeatherSunnyRegular from 'fluentui-icons-svelte/WeatherSunnyRegular.svelte';
	import logo from '#shared/assets/favicon-white.png';
	import { setMode, userPrefersMode } from 'mode-watcher';
	import { onMount, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';

	const compact = new MediaQuery('(max-width: 960px)');
	const nativeWindow = isTauri() ? getCurrentWindow() : undefined;
	const accountName = 'John Doe';
	const fruitOptions = [
		m.fruit_apple,
		m.fruit_banana,
		m.fruit_cherry,
		m.fruit_orange,
		m.fruit_pear
	];
	const languageOptions = [
		{ value: 'es', label: m.language_spanish },
		{ value: 'en', label: m.language_english }
	] as const;
	const sections = [
		{ label: m.nav_products, icon: BoxRegular },
		{ label: m.nav_sales, icon: ReceiptRegular },
		{ label: m.nav_finance, icon: WalletRegular },
		{ label: m.nav_banking, icon: BuildingBankRegular },
		{ label: m.nav_accounting, icon: CalculatorRegular },
		{ label: m.nav_hr, icon: PersonRegular },
		{ label: m.nav_documents, icon: FolderRegular },
		{ label: m.nav_settings, icon: SettingsRegular },
		{ label: m.nav_help, icon: QuestionCircleRegular }
	];
	const themeOptions = [
		{ value: 'system', label: m.theme_system, icon: DesktopRegular },
		{ value: 'dark', label: m.theme_dark, icon: WeatherMoonRegular },
		{ value: 'light', label: m.theme_light, icon: WeatherSunnyRegular }
	] as const;

	let {
		children,
		hideSideNav = false,
		minimal = false,
		activeView = 'dashboard',
		onViewChange,
		onSignOut
	}: {
		children: Snippet;
		hideSideNav?: boolean;
		minimal?: boolean;
		activeView?: 'dashboard' | 'third-parties';
		onViewChange?: (view: 'dashboard' | 'third-parties') => void;
		onSignOut?: () => void;
	} = $props();

	let collapsed = $derived(compact.current);
	let maximized = $state(false);
	let active = $state(true);
	let windowError = $state(false);
	let scrollTarget = $state<HTMLElement>();

	async function runWindowAction(action: () => Promise<unknown>) {
		try {
			await action();
			windowError = false;
		} catch {
			windowError = true;
		}
	}

	onMount(() => {
		if (!nativeWindow) return;

		const refresh = async () => {
			maximized = await nativeWindow.isMaximized();
		};

		void runWindowAction(refresh);

		const handlers = Promise.allSettled([
			nativeWindow.onResized(() => void runWindowAction(refresh)),
			nativeWindow.onFocusChanged(({ payload }) => {
				active = payload;
			})
		]);

		return () => {
			void handlers.then((results) => {
				for (const result of results) if (result.status === 'fulfilled') result.value();
			});
		};
	});
</script>

<div class="shell">
	{#snippet search()}
		<div class="shell-search">
			<AutoSuggestBox
				aria-label={m.search_fruit()}
				placeholder={m.search_placeholder()}
				notFoundText={m.search_no_suggestions()}
				style="padding-inline-start: 2rem"
				openOnFocus
				hideActionButtons
			>
				{#each fruitOptions as fruit, index (fruit)}
					{@const suggestion = fruit()}
					<AutoSuggestBoxOption {index} value={suggestion}>{suggestion}</AutoSuggestBoxOption>
				{/each}
			</AutoSuggestBox>
			<span class="search-icon" aria-hidden="true"><SearchRegular width="1em" /></span>
		</div>
	{/snippet}

	<AppWindow {active} {maximized}>
		<TitleBar class="matrix-titlebar" search={minimal ? undefined : search} data-tauri-drag-region>
			{#snippet leftControls()}
				{#if minimal}
					<TitleBarLeftControls class="shell-control" appName={APP_NAME} />
				{:else}
					<TitleBarLeftControls
						class="shell-control"
						appName={APP_NAME}
						globalNav
						releaseTag="ALFA"
					>
						{#snippet appIcon()}<img class="app-icon" src={logo} alt="" />{/snippet}
					</TitleBarLeftControls>
				{/if}
			{/snippet}

			{#snippet rightControls()}
				<TitleBarRightControls
					hideClose={!nativeWindow}
					hideMinimize={!nativeWindow}
					hideWindowToggle={!nativeWindow}
					onMinimize={nativeWindow
						? () => void runWindowAction(() => nativeWindow.minimize())
						: undefined}
					onWindowToggle={nativeWindow
						? () => void runWindowAction(() => nativeWindow.toggleMaximize())
						: undefined}
					onClose={nativeWindow
						? () => void runWindowAction(() => nativeWindow.close())
						: undefined}
				>
					{#snippet customMenu()}
						{#if !minimal}
							<div class="shell-account">
								<span>{accountName}</span>
								<Avatar
									size={28}
									name={accountName}
									color="colorful"
									active="active"
									aria-hidden="true"
								/>
							</div>
							<SegmentedControl
								class="shell-control shell-segments"
								size="small"
								aria-label={m.theme()}
								selectedValue={userPrefersMode.current}
								onSelectionChange={(_, value) => {
									if (value === 'system' || value === 'dark' || value === 'light') setMode(value);
								}}
								hideIndicator
							>
								{#each themeOptions as { value, icon, label } (value)}
									<SegmentedControlItem {value} {icon} aria-label={label()} title={label()} />
								{/each}
							</SegmentedControl>
							<SegmentedControl
								class="shell-control shell-segments"
								size="small"
								aria-label={m.language()}
								selectedValue={getLocale()}
								onSelectionChange={(_, value) => {
									if (isLocale(value)) {
										const href = (page.shallow?.url ?? page.url).href;

										// eslint-disable-next-line svelte/no-navigation-without-resolve -- Paraglide localizes the current absolute URL.
										void goto(localizeUrl(href, { locale: value }), { shallow: true });
									}
								}}
								hideIndicator
							>
								{#each languageOptions as { value, label } (value)}
									<SegmentedControlItem {value} aria-label={label()} title={label()}>
										{value.toUpperCase()}
									</SegmentedControlItem>
								{/each}
							</SegmentedControl>
							<Menu>
								<MenuTrigger>
									{#snippet children({ state, menuTriggerProps })}
										<Button
											{...menuTriggerProps}
											bind:ref={state.ref as any}
											class={['shell-control', menuTriggerProps.class]}
											appearance="subtle"
											aria-label="Settings"
										>
											<SettingsRegular width="1rem" height="1rem" />
										</Button>
									{/snippet}
								</MenuTrigger>
								<MenuPopover placement="bottom-end">
									<MenuList>
										<MenuItem>Preferences</MenuItem>
										<MenuItem>Keyboard shortcuts</MenuItem>
										{#if onSignOut}
											<MenuItem onclick={onSignOut}>{m.auth_sign_out()}</MenuItem>
										{/if}
									</MenuList>
								</MenuPopover>
							</Menu>
						{/if}
					{/snippet}
				</TitleBarRightControls>
			{/snippet}
		</TitleBar>

		{#if !hideSideNav}
			<SideNav
				class="matrix-nav"
				width={152}
				label={m.navigation()}
				bind:collapsed
				showToggle={false}
			>
				<SideNavItem
					class="shell-control shell-nav-item"
					as="button"
					label={m.dashboard()}
					icon={HomeFilled}
					active={activeView === 'dashboard'}
					aria-current={activeView === 'dashboard' ? 'page' : undefined}
					onclick={() => onViewChange?.('dashboard')}
				/>
				<SideNavItem
					class="shell-control shell-nav-item"
					as="button"
					label={m.nav_parties()}
					icon={PeopleTeamRegular}
					active={activeView === 'third-parties'}
					aria-current={activeView === 'third-parties' ? 'page' : undefined}
					onclick={() => onViewChange?.('third-parties')}
				/>

				{#each sections as section (section.label)}
					<SideNavItem
						class="shell-control shell-nav-item"
						as="button"
						label={section.label()}
						icon={section.icon}
						disabled
					/>
				{/each}

				{#snippet footer()}
					<SideNavItem
						class="shell-control shell-nav-item"
						as="button"
						label={collapsed ? m.expand_panel() : m.close_panel()}
						icon={PanelLeftContractRegular}
						onclick={() => (collapsed = !collapsed)}
					/>
				{/snippet}
			</SideNav>
		{/if}

		{#if minimal}
			<div class="shell-minimal-content">
				{@render children()}
			</div>
		{:else}
			<AppSurface bind:ref={scrollTarget}>
				{#if windowError}
					<p role="status" class="window-error">
						{m.window_error()}
					</p>
				{/if}

				{@render children()}
			</AppSurface>
			<ScrollBar scrollRef={scrollTarget ?? null} />
		{/if}
	</AppWindow>
</div>

<style>
	.shell {
		height: 100dvh;
		--shell-background: #470e17;
		--shell-titlebar: transparent;
		--shell-foreground: #fff;
	}
	.shell-minimal-content {
		position: relative;
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		inline-size: 100%;
		min-block-size: 0;
	}
	.shell :global(.matrix-titlebar),
	.shell :global(.matrix-nav) {
		z-index: 10;
	}
	.shell :global(.shell-control),
	.shell :global(.matrix-titlebar .fs-title-bar-caption-buttons) {
		--fs-text-primary: var(--shell-foreground);
		--fs-text-secondary: color-mix(in srgb, var(--shell-foreground) 88%, transparent);
		--fs-text-tertiary: color-mix(in srgb, var(--shell-foreground) 75%, transparent);
		--fs-text-disabled: color-mix(in srgb, var(--shell-foreground) 80%, transparent);
		--fs-subtle-fill-secondary: color-mix(in srgb, var(--shell-foreground) 13%, transparent);
		--fs-subtle-fill-tertiary: color-mix(in srgb, var(--shell-foreground) 20%, transparent);
		--fs-control-alt-fill-quaternary: color-mix(in srgb, var(--shell-foreground) 15%, transparent);
		--fs-focus-stroke-outer: var(--shell-foreground);
		--fs-control-alt-fill-secondary: color-mix(in srgb, var(--shell-foreground) 15%, transparent);
	}
	.shell :global(.shell-segments .fs-segmented-control-item.selected) {
		--fs-segmented-control-text-color: light-dark(#000, #fff);
	}
	.shell :global(.fs-app-window) {
		background-image: linear-gradient(
			to bottom,
			rgb(var(--fs-accent-light-2)),
			rgb(var(--fs-accent-dark-3))
		) !important;
		background-clip: padding-box !important;
	}
	.shell :global(.shell-nav-item) {
		--fs-accent-fill-default: var(--shell-foreground);
	}
	.shell :global(.fs-app-surface) {
		/* Keep the outgoing SSGOI view anchored to the surface during navigation. */
		position: relative;
		background-clip: border-box !important;
	}
	.shell-search {
		position: relative;
		min-inline-size: 0;
	}
	.shell-account {
		display: flex;
		align-items: center;
		gap: 8px;
		padding-inline: 4px;
		color: var(--shell-foreground);
		white-space: nowrap;
	}
	.shell-search :global(.fs-auto-suggest-box) {
		width: 100%;
	}
	.search-icon {
		pointer-events: none;
		position: absolute;
		inset-block-start: 50%;
		transform: translateY(-50%);
		display: grid;
		color: var(--fs-text-secondary);
		inset-inline-start: 0.65rem;
	}
	.app-icon {
		width: 16px;
		height: 16px;
		object-fit: contain;
	}
	.window-error {
		margin: 8px 16px;
		color: var(--fs-system-critical);
	}
</style>
