import { flushSync, getContext, setContext } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';

interface ViewNavigation {
	navigate: (update: () => void, scrollTop?: number) => void;
	getScrollTop: () => number;
}

const key = Symbol('view transition');

export function provideViewTransition(getViewport: () => HTMLElement | null): ViewNavigation {
	let active: ViewTransition | undefined;
	let revision = 0;

	function navigate(update: () => void, scrollTop = 0) {
		const current = ++revision;
		const commit = () => {
			if (current !== revision) return;

			flushSync(update);
			const viewport = getViewport();
			if (viewport?.isConnected)
				viewport.scrollTo({ top: scrollTop, left: 0, behavior: 'instant' });
		};

		active?.skipTransition();
		if (!document.startViewTransition || prefersReducedMotion.current) {
			commit();
			return;
		}

		const transition = document.startViewTransition(commit);
		active = transition;

		// Skipping an interrupted transition rejects its ready promise.
		void transition.ready.catch(() => {});
		const clear = () => {
			if (active === transition) active = undefined;
		};
		void transition.finished.then(clear, clear);
	}

	return setContext(key, { navigate, getScrollTop: () => getViewport()?.scrollTop ?? 0 });
}

export function getViewTransition(): ViewNavigation {
	return (
		getContext<ViewNavigation | undefined>(key) ?? {
			navigate: (update) => update(),
			getScrollTop: () => 0
		}
	);
}
