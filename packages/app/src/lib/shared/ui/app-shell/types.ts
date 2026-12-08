import type { Snippet } from 'svelte';

export interface AppShellProps {
	children: Snippet;
	hideSideNav?: boolean;
	minimal?: boolean;
	activeView?: 'dashboard' | 'third-parties';
	scrollViewport?: HTMLElement | null;
	onViewChange?: (view: 'dashboard' | 'third-parties') => void;
	onSignOut?: () => void;
}
