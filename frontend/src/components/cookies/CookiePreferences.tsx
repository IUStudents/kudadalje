import { getRouteApi, useLocation } from "@tanstack/react-router";
import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import { focusForAnnouncement } from "../../lib/useRouteHeadingFocus";

const localeRoute = getRouteApi("/{-$locale}");
const categories = ["analytics", "marketing"] as const;
type Choices = Record<(typeof categories)[number], boolean>;
const essentialOnly: Choices = { analytics: false, marketing: false };
const storageKey = "kudadalje-cookie-preferences-v1";
const OpenPreferences = createContext<() => void>(() => {});
export const useOpenCookiePreferences = () => useContext(OpenPreferences);

function readChoices(): Choices | null {
	try {
		const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
		if (
			typeof saved?.analytics === "boolean" &&
			typeof saved?.marketing === "boolean"
		) {
			return { analytics: saved.analytics, marketing: saved.marketing };
		}
	} catch {
		// Storage can be unavailable or contain an outdated value.
	}
	return null;
}

const focus =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";
const action = `min-h-11 cursor-pointer rounded-leaf px-2 py-2 text-base font-bold leading-tight ${focus}`;
const primary = `${action} bg-btn-primary-bg text-btn-primary-text`;
const secondary = `${action} border-2 border-muted text-text`;

export function CookiePreferences({ children }: { children: ReactNode }) {
	const { t } = localeRoute.useLoaderData();
	const readingLegalPage = useLocation({
		select: ({ pathname }) =>
			/^\/(?:en\/)?(?:privacy|terms)\/?$/.test(pathname),
	});
	// Undefined until the first storage read. A manual draft takes precedence
	// over the route-dependent notice, including before a choice is saved.
	const [saved, setSaved] = useState<Choices | null>();
	const [draft, setDraft] = useState<Choices | null>(null);
	const view = draft
		? "settings"
		: saved === null && !readingLegalPage
			? "notice"
			: null;
	const dialog = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const restore = () => setSaved(readChoices());
		restore();
		const sync = (event: StorageEvent) => {
			if (event.key === storageKey || event.key === null) restore();
		};
		window.addEventListener("storage", sync);
		return () => window.removeEventListener("storage", sync);
	}, []);

	useEffect(() => {
		const panel = dialog.current;
		if (!panel) return;
		if (!view) {
			panel.close();
			return;
		}
		if (!panel.open) panel.showModal();
		focusForAnnouncement(panel.querySelector<HTMLElement>("h2"));
	}, [view]);

	function open() {
		setDraft(saved ?? essentialOnly);
	}
	function save(choices: Choices) {
		try {
			localStorage.setItem(storageKey, JSON.stringify(choices));
		} catch {
			// Keep the selection for this visit when storage is blocked.
		}
		setDraft(null);
		setSaved(choices);
	}

	return (
		<OpenPreferences.Provider value={open}>
			{children}
			<button
				type="button"
				aria-label={t.common.cookies.settings}
				title={t.common.cookies.settings}
				aria-haspopup="dialog"
				onClick={open}
				className={`fixed right-4 bottom-4 z-40 hidden size-12 cursor-pointer place-items-center rounded-full border-2 border-muted bg-surface text-2xl shadow-section lg:grid ${focus}`}
			>
				{/* Replace the placeholder when the cookie symbol is added to frontend/public/assets/icons/sprite.svg. */}
				<span aria-hidden="true">🍪</span>
			</button>
			<dialog
				ref={dialog}
				closedby="none"
				aria-labelledby={
					view === "settings" ? "cookie-settings-title" : "cookie-heading"
				}
				onCancel={(event) => event.preventDefault()}
				onKeyDown={(event) => {
					if (event.key === "Escape") event.preventDefault();
				}}
				className={`cookie-popup fixed inset-x-0 top-auto bottom-[max(1.5rem,env(safe-area-inset-bottom))] mx-auto mb-0 max-h-[calc(100dvh-3rem)] w-[calc(100%-3rem)] overflow-y-auto overscroll-contain rounded-campus border border-muted bg-surface p-4 text-text shadow-[0_12px_32px_rgba(0,0,0,0.24)] backdrop:bg-menu-backdrop backdrop:backdrop-blur-[2px] ${view === "settings" ? "max-w-lg lg:max-w-5xl" : "max-w-85 lg:mr-6"}`}
			>
				{!draft ? (
					<div className="grid gap-2.5">
						<h2
							id="cookie-heading"
							tabIndex={-1}
							className="text-[15px] font-bold leading-4.5"
						>
							{t.common.cookies.title}
						</h2>
						<p className="text-[13px] leading-4.5 text-muted">
							{t.common.cookies.notice}
						</p>
						<div className="grid grid-cols-2 gap-2">
							<button
								type="button"
								className={primary}
								onClick={() => save({ analytics: true, marketing: true })}
							>
								{t.common.cookies.acceptAll}
							</button>
							<button type="button" className={secondary} onClick={open}>
								{t.common.cookies.preferences}
							</button>
						</div>
					</div>
				) : (
					<div className="mx-auto grid max-w-6xl gap-3">
						<h2
							tabIndex={-1}
							id="cookie-settings-title"
							className="font-display text-2xl font-bold"
						>
							{t.common.cookies.settings}
						</h2>
						<p className="text-sm text-muted">{t.common.cookies.description}</p>
						<div className="grid gap-2 lg:grid-cols-4">
							<label className="flex min-h-11 items-center justify-between gap-3 rounded-leaf bg-bg px-3 py-2 text-muted grayscale">
								<span className="grid">
									<strong>{t.common.cookies.essential}</strong>
									<span className="text-sm">{t.common.cookies.alwaysOn}</span>
								</span>
								<input type="checkbox" className="size-5" checked disabled />
							</label>
							{categories.map((category) => (
								<label
									key={category}
									className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-leaf border border-muted px-3 py-2 font-bold"
								>
									{t.common.cookies[category]}
									<input
										type="checkbox"
										className={`size-5 accent-muted ${focus}`}
										checked={draft[category]}
										onChange={(event) =>
											setDraft({
												...draft,
												[category]: event.currentTarget.checked,
											})
										}
									/>
								</label>
							))}
							<div className="grid content-center rounded-leaf bg-bg px-3 py-2">
								<strong>{t.common.cookies.future}</strong>
								<span className="text-sm text-muted">
									{t.common.cookies.unavailable}
								</span>
							</div>
						</div>
						<div className="grid grid-cols-2 gap-2 lg:justify-self-end">
							<button
								type="button"
								className={secondary}
								onClick={() => save(essentialOnly)}
							>
								{t.common.cookies.accept}
							</button>
							<button
								type="button"
								className={primary}
								onClick={() => save(draft)}
							>
								{t.common.cookies.save}
							</button>
						</div>
					</div>
				)}
			</dialog>
		</OpenPreferences.Provider>
	);
}
