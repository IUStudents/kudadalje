export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "kudadalje-theme";

/**
 * Reads the theme applied to `<html>` by the bootstrap script in `index.html`.
 * The script always sets either `light` or `dark`, so this never falls back
 * to the system preference at runtime.
 */
export function getTheme(): Theme {
	return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyTheme(theme: Theme): void {
	document.documentElement.classList.toggle("dark", theme === "dark");
	try {
		localStorage.setItem(THEME_STORAGE_KEY, theme);
	} catch {
		// Private mode / storage disabled — the theme still applies for this page.
	}
}

export function toggleTheme(): Theme {
	const next: Theme = getTheme() === "dark" ? "light" : "dark";
	applyTheme(next);
	return next;
}
