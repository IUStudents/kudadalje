import { useParams } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Universal form-field styling, error display and shake-on-error behaviour.
 *
 * Everything here is reusable: the style tokens mirror what `/contact` and
 * the auth forms need, the `ErrorSlot` reserves a fixed line so an appearing
 * message never shifts the layout, and `useFieldValidation` generalises the
 * invalid/shake/blur pattern first used on `/contact`.
 *
 * The shake itself is the shared `.animate-field-shake` utility declared in
 * `src/styles/global.css` (disabled under `prefers-reduced-motion: reduce`),
 * NOT a per-field `element.animate()` call — so the animation respects the
 * user's motion preference and replays cleanly via `onAnimationEnd`.
 */

/** Focus ring shared by every focusable control. */
export const focus =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

/**
 * Text-input base: width, radius, typography, placeholder colour and focus
 * ring. Height and padding are deliberately left to each consumer (via the
 * `extra` argument of `fieldClassName`/`fieldClass`) so forms of different
 * densities share one base without fighting over Tailwind's class order.
 */
export const fieldBase = `block w-full min-w-0 rounded-leaf text-base text-text placeholder:text-muted ${focus}`;

/** Sizing used by the compact auth forms (`/login`, `/signup`). */
export const authField = "h-13 px-4";

/** Idle border for a text input (the default state). */
export const fieldIdle = "border-[1.5px] border-muted bg-surface";

/** Error border for a text input: red box + red ring outside the box. */
export const fieldError =
	"border-2 border-danger bg-surface outline-2 outline-offset-2 outline-danger";

/** Shakes a field once when an error appears (replayed via `onAnimationEnd`). */
export const shakeClass = "animate-field-shake";

/** Reserved error line under a field. */
export const errorSlotClass =
	"min-h-6 pt-1 text-sm leading-5 font-semibold text-danger";

/** Auth-card tokens (kept here so `styles.ts` can be deleted). */
export const link = `inline-flex min-h-11 items-center font-bold text-text underline underline-offset-4 ${focus}`;
export const submitButton = `min-h-13 w-full cursor-pointer rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:brightness-95 ${focus}`;
export const card =
	"min-w-0 rounded-[8px_24px] border-[1.5px] border-sage bg-surface p-5 lg:p-8";
export const formTitle =
	"font-display text-[32px] leading-tight font-semibold outline-none";
export const checkbox = `size-5 shrink-0 accent-text ${focus}`;

/**
 * Reserves a fixed line under every field so an appearing message never
 * shifts the layout. Always rendered (never conditional) — the message text
 * simply swaps in/out of the reserved space, and `role="alert"` announces it.
 */
export function ErrorSlot({ id, children }: { id: string; children?: string }) {
	return (
		<p id={id} role="alert" className={errorSlotClass}>
			{children}
		</p>
	);
}

/**
 * Builds the className for a text field from its error + shake state. `extra`
 * is appended verbatim (e.g. `"pr-14"` for a password toggle).
 */
export function fieldClassName(
	errored: boolean,
	shaking: boolean,
	extra = "",
): string {
	const state = errored ? fieldError : fieldIdle;
	return `${fieldBase} ${state}${shaking ? ` ${shakeClass}` : ""}${extra ? ` ${extra}` : ""}`;
}

/**
 * Hook: per-field error messages + shake-on-error, mirroring `/contact`.
 *
 * Pass a `validate()` that returns a `{ field → message }` map for the whole
 * form (only failing fields need entries). The hook exposes:
 *
 * - `errors`           — current `{ field → message }` map
 * - `shaking`          — fields mid-shake (cleared via `onAnimationEnd`)
 * - `fieldClass`       — `className` builder for a text input
 * - `stopShake`        — pass to `onAnimationEnd` so the next error replays
 * - `validateOnBlur`   — show/clear one field's error when focus leaves it
 *                        (empty fields are skipped; they only error on submit)
 * - `validateOnChange` — clear fields that are now valid while typing
 * - `showAllErrors`    — on submit: set every issue + shake failing fields
 *
 * It stores the *message* (not just a boolean), so it is a strict superset of
 * `/contact`'s `invalid` record and supports mismatch-style errors
 * ("Passwords do not match.") that a boolean cannot express.
 */
export function useFieldValidation<T extends string>(
	validate: () => Partial<Record<T, string>>,
) {
	const [errors, setErrors] = useState<Partial<Record<T, string>>>({});
	const [shaking, setShaking] = useState<Partial<Record<T, boolean>>>({});
	const locale = useParams({
		strict: false,
		select: (params) => params.locale,
	});

	// Refresh only messages already shown. Leave untouched fields and drafts alone.
	const previousLocale = useRef(locale);
	useEffect(() => {
		if (previousLocale.current === locale) return;
		previousLocale.current = locale;
		const fields = Object.keys(errors) as T[];
		if (!fields.length) return;
		const fresh = validate();
		const next: Partial<Record<T, string>> = {};
		for (const field of fields) {
			if (fresh[field]) next[field] = fresh[field];
		}
		setErrors(next);
	}, [locale, errors, validate]);

	const stopShake = useCallback((name: T) => {
		setShaking((state) => (state[name] ? { ...state, [name]: false } : state));
	}, []);

	/** Clears fields that are now valid. `also` re-checks extra fields (e.g.
	 *  the confirm field when the password changes). */
	const validateOnChange = useCallback(
		(name: T, also: T[] = []) => {
			const fresh = validate();
			setErrors((prev) => {
				let next = prev;
				for (const field of [name, ...also]) {
					if (field in prev && !fresh[field]) {
						if (next === prev) next = { ...prev };
						delete next[field];
					}
				}
				return next;
			});
		},
		[validate],
	);

	/**
	 * Shows or clears a field's error when focus leaves it.
	 *
	 * Pass the field's current value. An empty field is *not* treated as
	 * invalid on blur — leaving a required field blank only becomes an error on
	 * submit. This keeps fields from turning red when the form auto-focuses
	 * one on load and the user tabs away, or when they merely click past an
	 * untouched field. A non-empty value is validated normally.
	 */
	const validateOnBlur = useCallback(
		(name: T, value: string) => {
			const empty = value.trim() === "";
			const message = empty ? undefined : validate()[name];
			setErrors((prev) => {
				if (message) {
					if (prev[name] === message) return prev;
					return { ...prev, [name]: message };
				}
				if (!(name in prev)) return prev;
				const next = { ...prev };
				delete next[name];
				return next;
			});
			if (message)
				setShaking((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
		},
		[validate],
	);

	/** On submit: set every issue and start the shake for every failing field. */
	const showAllErrors = useCallback((issues: Partial<Record<T, string>>) => {
		setErrors(issues);
		setShaking(() => {
			const next: Partial<Record<T, boolean>> = {};
			for (const name of Object.keys(issues) as T[]) next[name] = true;
			return next;
		});
	}, []);

	const fieldClass = useCallback(
		(name: T, extra = "") =>
			fieldClassName(!!errors[name], !!shaking[name], extra),
		[errors, shaking],
	);

	return {
		errors,
		shaking,
		fieldClass,
		stopShake,
		validateOnBlur,
		validateOnChange,
		showAllErrors,
	};
}
