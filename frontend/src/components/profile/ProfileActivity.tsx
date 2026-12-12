import { useId, useState } from "react";
import type { PublicProfile } from "../../data/profiles";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import ProfileBookmarks from "./ProfileBookmarks";
import ProfileDiscussions from "./ProfileDiscussions";
import ProfileQuizResults from "./ProfileQuizResults";

const sections = ["posts", "replies", "bookmarks", "results"] as const;
type Section = (typeof sections)[number];

export default function ProfileActivity({ viewer }: { viewer: PublicProfile }) {
	const t = getTranslations(defaultLocale).profile;
	const tabs = sections.filter(
		(tab) => tab !== "results" || viewer.role === "highSchool",
	);
	const [active, setActive] = useState<Section>("posts");
	const id = useId();

	return (
		<section aria-label={t.activity} className="mt-6 lg:mt-8">
			<div className="relative lg:hidden">
				<select
					aria-label={t.activity}
					value={active}
					onChange={(event) =>
						setActive(tabs[event.target.selectedIndex] ?? "posts")
					}
					className="h-11 w-full appearance-none rounded-leaf border-2 border-sage bg-surface px-4 pr-10 font-sans text-sm font-bold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
				>
					{tabs.map((tab) => (
						<option key={tab} value={tab}>
							{t[tab]}
						</option>
					))}
				</select>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 size-2.5 border-r-2 border-b-2 border-text rotate-45"
				/>
			</div>
			<div
				role="tablist"
				aria-label={t.activity}
				className="hidden gap-2 lg:flex"
			>
				{tabs.map((tab, index) => (
					<button
						type="button"
						key={tab}
						role="tab"
						id={`${id}-${tab}`}
						aria-controls={`${id}-panel-${tab}`}
						aria-selected={tab === active}
						tabIndex={tab === active ? 0 : -1}
						onClick={() => setActive(tab)}
						onKeyDown={(event) => {
							const next = {
								ArrowRight: tabs[(index + 1) % tabs.length],
								ArrowLeft: tabs[(index + tabs.length - 1) % tabs.length],
								Home: tabs[0],
								End: tabs.at(-1),
							}[event.key];
							if (!next) return;
							event.preventDefault();
							setActive(next);
							document.getElementById(`${id}-${next}`)?.focus();
						}}
						className={`inline-flex min-h-11 cursor-pointer flex-1 items-center justify-center rounded-leaf px-4 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text ${tab === active ? "bg-btn-primary-bg text-btn-primary-text border-2 border-btn-primary-border" : "bg-surface text-muted border-[1.5px] border-sage hover:text-text"}`}
					>
						{t[tab]}
					</button>
				))}
			</div>
			{tabs.map((tab) => (
				<div
					key={tab}
					role="tabpanel"
					id={`${id}-panel-${tab}`}
					aria-labelledby={`${id}-${tab}`}
					hidden={tab !== active}
					className="mt-5 lg:mt-6"
				>
					{tab === "posts" && <ProfileDiscussions mode="posts" />}
					{tab === "replies" && <ProfileDiscussions mode="replies" />}
					{tab === "bookmarks" && (
						<ProfileBookmarks username={viewer.username} />
					)}
					{tab === "results" && (
						<ProfileQuizResults username={viewer.username} />
					)}
				</div>
			))}
		</section>
	);
}
