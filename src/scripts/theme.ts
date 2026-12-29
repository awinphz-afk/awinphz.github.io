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
	document.querySelectorAll<HTMLElement>('[data-theme-icon="sun"]').forEach((el) => {
		el.style.display = theme === 'dark' ? 'inline-flex' : 'none';
	});
	document.querySelectorAll<HTMLElement>('[data-theme-icon="moon"]').forEach((el) => {
		el.style.display = theme === 'light' ? 'inline-flex' : 'none';
	});
	document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
		btn.setAttribute('aria-pressed', String(theme === 'light'));
		btn.title = theme === 'dark' ? 'Chuyển giao diện sáng / Switch to light' : 'Chuyển giao diện tối / Switch to dark';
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
