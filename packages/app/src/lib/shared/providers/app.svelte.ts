import { createContext } from 'svelte';

export const [getAppContext, setAppContext] = createContext<{
	state: {
		isFullScreen: boolean;
		isUserAuthenticated?: boolean;
		theme?: 'light' | 'dark';
	};
	methods?: {
		toggleFullScreen?: () => void;
		/** Cierra la sesión y devuelve al formulario de acceso. */
		signOut?: () => Promise<void>;
	};
}>();
