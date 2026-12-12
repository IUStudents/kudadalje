import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { getUniversityBySlug } from "../../data/universities";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import { Icon } from "../ui/Icon";

const ius = getUniversityBySlug("ius");
const unsa = getUniversityBySlug("unsa");
const bookmarks = [
	{ kind: "university", university: ius, name: ius?.fullName },
	{
		kind: "faculty",
		university: unsa,
		name: unsa?.faculties.find((f) => f.id === "etf")?.name,
	},
	{
		kind: "program",
		university: ius,
		name: ius?.faculties
			.find((f) => f.id === "fens")
			?.programs.find((p) => p.slug === "softverski-inzinjering")?.name,
	},
] as const;

export default function ProfileBookmarks({ username }: { username: string }) {
	const t = getTranslations(defaultLocale).profile;
	const storageKey = `kudadalje.demo-bookmarks.${username}`;
	const [removed, setRemoved] = useState<string[]>(() => {
		try {
			const saved: unknown = JSON.parse(
				sessionStorage.getItem(storageKey) ?? "[]",
			);
			return Array.isArray(saved)
				? saved.filter((id) => typeof id === "string")
				: [];
		} catch {
			return [];
		}
	});
	const [lastRemoved, setLastRemoved] = useState<string>();
	const visible = bookmarks.filter((item) => !removed.includes(item.kind));

	function update(next: string[], last?: string) {
		setRemoved(next);
		setLastRemoved(last);
		try {
			sessionStorage.setItem(storageKey, JSON.stringify(next));
		} catch {
			// Keep changes in the open profile when storage is unavailable.
		}
	}

	return (
		<div className="grid gap-4 text-text">
			{visible.map(
				({ kind, university, name }) =>
					university &&
					name && (
						<article
							key={kind}
							className="flex items-center justify-between gap-3 rounded-campus border-[1.5px] border-sage bg-surface py-4 pr-3 pl-5 lg:px-7 lg:py-5"
						>
							<div>
								<span className="text-sm font-bold text-muted">{t[kind]}</span>
								<h2 className="mt-1 font-display text-[23px] font-semibold leading-tight lg:text-[28px]">
									{name[defaultLocale]}
								</h2>
								<Link
									to="/universities/$uni"
									params={{ uni: university.slug }}
									className="-mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted hover:underline focus-visible:outline-2"
								>
									{university.name[defaultLocale]}
									<Icon name="arrow-right" className="size-4" />
								</Link>
							</div>
							<button
								type="button"
								title={t.remove}
								aria-label={`${t.remove} · ${name[defaultLocale]}`}
								onClick={() => update([...removed, kind], kind)}
								className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-leaf border-[1.5px] border-sage bg-bg text-muted hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2"
							>
								<Icon name="bookmark" className="size-5" />
							</button>
						</article>
					),
			)}
			{visible.length === 0 && (
				<p className="rounded-campus border border-sage bg-surface p-6">
					{t.empty}
				</p>
			)}
			<div role="status">
				{lastRemoved && (
					<div className="flex items-center gap-3 text-sm text-muted">
						{t.removed}
						<button
							type="button"
							onClick={() => update(removed.filter((id) => id !== lastRemoved))}
							className="min-h-11 cursor-pointer px-2 font-bold underline focus-visible:outline-2"
						>
							{t.undo}
						</button>
					</div>
				)}
			</div>
		</div>
	);
}
