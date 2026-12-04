import { mode } from 'mode-watcher';

// Canvas charts need the resolved theme to update their colors.
export const prefersDark = {
	get current() {
		return mode.current === 'dark';
	}
};
