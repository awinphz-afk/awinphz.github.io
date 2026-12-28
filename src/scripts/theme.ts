export type Theme = 'dark' | 'light';

const THEME_KEY = 'awinphz-theme';

export function resolveTheme(saved: string | null): Theme {
	return saved === 'light' ? 'light' : 'dark';
}

export function getCurrentTheme(): Theme {
	try {
		return resolveTheme(localStorage.getItem(THEME_KEY));
	} catch {
		return 'dark';
	}
}

export function applyTheme(theme: Theme): void {
	document.documentElement.dataset.theme = theme;
	document.querySelectorAll<HTMLElement>('[data-theme-option]').forEach((el) => {
		el.classList.toggle('is-active', el.dataset.themeOption === theme);
	});
	document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
		btn.setAttribute('aria-pressed', String(theme === 'light'));
		btn.setAttribute(
			'aria-label',
			theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
		);
	});
}

export function initTheme(): () => void {
	let current = getCurrentTheme();
	applyTheme(current);

	const onToggle = () => {
		current = current === 'dark' ? 'light' : 'dark';
		try {
			localStorage.setItem(THEME_KEY, current);
		} catch {}
		applyTheme(current);
	};

	const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]'));
	btns.forEach((btn) => btn.addEventListener('click', onToggle));

	return () => {
		btns.forEach((btn) => btn.removeEventListener('click', onToggle));
	};
}
