import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { localizeHref, programLink } from "../../data/navigation";
import { resolveBookmark } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import BookmarkButton from "../ui/BookmarkButton";
import EmptyState from "./EmptyState";

const localeRoute = getRouteApi("/{-$locale}");

export default function ProfileBookmarks() {
	const { locale } = localeRoute.useRouteContext();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"profile" | "universityDetail">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile", "universityDetail"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load bookmark translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	const { account, toggleBookmark } = useDemoSession();
	const [removed, setRemoved] = useState<string>();
	const undo = useRef<HTMLButtonElement>(null);
	const restored = useRef<string | undefined>(undefined);
	useEffect(() => {
		if (removed) undo.current?.focus();
		else if (restored.current) {
			document
				.getElementById(`saved-${restored.current}`)
				?.querySelector("button")
				?.focus();
			restored.current = undefined;
		}
	}, [removed]);

	if (loaded?.locale !== locale) return null;
	const { profile: t, universityDetail } = loaded.t;
	const items =
		account?.bookmarks
			.map((key) => resolveBookmark(key, locale))
			.filter((item) => item !== undefined) ?? [];
	return (
		<>
			{items.length ? (
				<div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
					{items.map(
						({
							key,
							kind,
							name,
							uni,
							faculty,
							programSlug,
							university,
							type,
							location,
						}) => (
							<article
								id={`saved-${key}`}
								key={key}
								className="flex min-w-0 flex-col gap-3 rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-6"
							>
								<div className="flex items-center justify-between gap-2 text-sm font-bold text-muted">
									{t[kind]}
									<BookmarkButton
										variant="compact"
										name={name}
										id={key}
										onRemoved={setRemoved}
									/>
								</div>
								<Link
									{...(faculty && programSlug
										? programLink(locale, uni, faculty, programSlug)
										: {
												to: "/{-$locale}/universities/$uni" as const,
												params: {
													locale: locale === "en" ? "en" : undefined,
													uni,
												},
												search: { faculty },
												hash: faculty ? "faculty" : undefined,
											})}
									className="flex min-h-11 flex-col justify-center hover:underline focus-visible:outline-2"
								>
									<h2 className="font-display text-[25px] font-semibold leading-tight">
										{name}
									</h2>
								</Link>
								<p className="mt-auto text-sm text-muted">
									{kind === "university"
										? universityDetail.institutionType[type] +
											" · " +
											location.split(" · ")[0]
										: university}
								</p>
							</article>
						),
					)}
				</div>
			) : (
				<EmptyState
					title={t.noBookmarks}
					description={t.noBookmarksText}
					action={t.programs}
					href={localizeHref("/universities", locale)}
				/>
			)}
			<div role="status">
				{removed && !account?.bookmarks.includes(removed) && (
					<div className="mt-3 flex items-center gap-3 text-sm text-muted">
						{t.removed}
						<button
							ref={undo}
							type="button"
							onClick={() => {
								restored.current = removed;
								toggleBookmark(removed);
								setRemoved(undefined);
							}}
							className="min-h-11 cursor-pointer px-2 font-bold underline focus-visible:outline-2"
						>
							{t.undo}
						</button>
					</div>
				)}
			</div>
		</>
	);
}
