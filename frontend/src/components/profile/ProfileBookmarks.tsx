import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { resolveBookmark } from "../../lib/activity";
import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import { Icon } from "../ui/Icon";
import EmptyState from "./EmptyState";

export default function ProfileBookmarks() {
	const { profile: t, universityDetail } = getTranslations(defaultLocale);
	const { account, toggleBookmark } = useDemoSession();
	const [removed, setRemoved] = useState<string>();
	const items =
		account?.bookmarks
			.map(resolveBookmark)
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
							program,
							university,
							type,
							location,
						}) => (
							<article
								key={key}
								className="flex min-w-0 flex-col gap-3 rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-6"
							>
								<div className="flex items-center justify-between gap-2 text-sm font-bold text-muted">
									{t[kind]}
									<button
										type="button"
										aria-label={`${t.remove} · ${name}`}
										title={t.remove}
										onClick={() => {
											toggleBookmark(key);
											setRemoved(key);
										}}
										className="grid size-11 cursor-pointer place-items-center rounded-leaf border border-sage bg-bg hover:bg-alt focus-visible:outline-2"
									>
										<Icon name="bookmark" className="size-5" />
									</button>
								</div>
								<Link
									to="/universities/$uni"
									params={{ uni }}
									search={{ faculty }}
									hash={
										program
											? `program-${program}`
											: faculty
												? "faculty"
												: undefined
									}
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
					href="/universities"
				/>
			)}
			<div role="status">
				{removed && !account?.bookmarks.includes(removed) && (
					<div className="mt-3 flex items-center gap-3 text-sm text-muted">
						{t.removed}
						<button
							type="button"
							onClick={() => {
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
