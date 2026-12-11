import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "kudadalje-theme";

/**
 * Reads the theme applied to `<html>` by the bootstrap script in the root
 * route's `RootDocument`. The script always sets either `light` or `dark`, so
 * this never falls back to the system preference at runtime.
 *
 * Browser only. On the server there is no `document`, so it returns `"light"`.
 * Never use the result during render to decide what to paint — use `useTheme()`
 * instead.
 */
export function getTheme(): Theme {
	if (typeof document === "undefined") return "light";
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

/**
 * Toggles the palette and returns the new value. Browser only — call it from
 * an event handler, never during render.
 */
export function toggleTheme(): Theme {
	const next: Theme = getTheme() === "dark" ? "light" : "dark";
	applyTheme(next);
	return next;
}

/**
 * Theme for components that render something theme-dependent.
 *
 * Always starts as `"light"`, which is exactly what the server rendered, so the
 * first client render matches the HTML and hydration is clean. The real theme
 * is read in `useEffect` (after hydration) and re-applied, so a dark-mode user
 * sees the correct icon one tick later instead of a hydration error.
 *
 * Do not replace this with `useState(getTheme)`: that reads `document` during
 * render, which returns `"light"` on the server and the stored theme on the
 * client, producing a mismatch React cannot recover from.
 */
export function useTheme(): [Theme, () => void] {
	const [theme, setTheme] = useState<Theme>("light");

	useEffect(() => {
		setTheme(getTheme());
	}, []);

	const toggle = () => {
		if (
			typeof document.startViewTransition !== "function" ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		) {
			setTheme(toggleTheme());
			return;
		}

		document.startViewTransition(() => {
			// Capture the new toggle icon and palette in the same frame.
			flushSync(() => setTheme(toggleTheme()));
		});
	};

	return [theme, toggle];
}
