import { getRouteApi, Link } from "@tanstack/react-router";
import { useState } from "react";
import BaseLayout from "../../layouts/BaseLayout";
import type { Locale, Translations } from "../../lib/locale.ts";
import type {
	PublicUniversitySummary,
	UniversitySector,
} from "../../lib/universityCatalog";
import { resolveUniversityMedia } from "../../lib/universityMedia";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import { Icon } from "../ui/Icon";
import UniversityPicture from "./UniversityPicture";

type Filter = "all" | UniversitySector;
type Copy = Translations<"universityDirectory">["universityDirectory"];
const localeRoute = getRouteApi("/{-$locale}");

function UniversityCard({
	university,
	copy,
	locale,
	openForum,
	expanded,
	onToggle,
}: {
	university: PublicUniversitySummary;
	copy: Copy;
	locale: Locale;
	openForum: boolean;
	expanded: boolean;
	onToggle: () => void;
}) {
	const [failedBackdropSrc, setFailedBackdropSrc] = useState<string | null>(
		null,
	);
	const destination = {
		to: "/{-$locale}/universities/$uni",
		params: {
			locale: locale === "en" ? "en" : undefined,
			uni: university.slug,
		},
		hash: openForum ? "forum" : undefined,
	} as const;
	const panelId = `more-${university.slug}`;
	const name = university.name;
	const address = university.address.trim() || copy.addressUnavailable;
	const backdropMedia = resolveUniversityMedia(
		university.backdropUrl,
		"backdrop",
	);
	const showBackdrop =
		backdropMedia !== null && failedBackdropSrc !== backdropMedia.fallbackSrc;

	return (
		<article className="flex w-full flex-col rounded-campus border-[1.5px] border-sage bg-surface px-4 py-3.5 lg:min-h-[431px] lg:px-[22px] lg:pt-[18px]">
			<Link
				{...destination}
				className="group block rounded-campus focus-visible:outline-2 focus-visible:outline-offset-2"
			>
				<h2 className="font-display text-[28px] font-semibold leading-[34px] group-hover:underline lg:text-[32px] lg:leading-10">
					{name}
				</h2>
				<div className="mt-5 flex aspect-video w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-campus bg-campus-photo text-campus-caption lg:mt-[22px]">
					{showBackdrop ? (
						<UniversityPicture
							media={backdropMedia}
							loading="lazy"
							decoding="async"
							onError={() => setFailedBackdropSrc(backdropMedia.fallbackSrc)}
							pictureClassName="block size-full"
							imgClassName="size-full object-cover object-center"
						/>
					) : (
						<>
							<svg
								aria-hidden="true"
								width="40"
								height="40"
								viewBox="0 0 40 40"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<rect x="4" y="6" width="32" height="28" rx="4" />
								<circle cx="14" cy="15" r="3" />
								<path d="m5 30 9-9 6 5 7-10 8 10" />
							</svg>
							<span className="text-sm font-medium">{copy.photo}</span>
						</>
					)}
				</div>
			</Link>
			<span
				data-type={university.sector}
				className="mt-[18px] inline-flex min-h-7 min-w-[83px] items-center justify-center self-start rounded-[4px_12px] bg-campus-public data-[type=private]:bg-campus-private px-3 text-sm font-bold text-campus-ink"
			>
				{copy[university.sector]}
			</span>
			<div id={panelId} className={expanded ? "block" : "hidden lg:block"}>
				<dl className="mt-[18px] grid gap-4 lg:mt-5 lg:gap-6">
					<div>
						<dt className="text-sm font-medium leading-[22px] text-muted">
							{copy.location}
						</dt>
						<dd className="text-lg leading-7">{address}</dd>
					</div>
				</dl>
				<div className="pt-4 lg:hidden">
					<Link
						{...destination}
						className="inline-flex min-h-11 items-center gap-2 font-bold text-muted underline"
					>
						{copy.open.replace("{name}", name)}{" "}
						<Icon name="arrow-right" width={18} height={18} />
					</Link>
				</div>
			</div>
			<button
				type="button"
				aria-expanded={expanded}
				aria-controls={panelId}
				onClick={onToggle}
				className="mt-4 inline-flex min-h-11 items-center gap-2 self-end rounded-leaf px-3 font-bold text-muted hover:underline lg:hidden"
			>
				{expanded ? copy.less : copy.more}
				<span className="sr-only"> · {name}</span>
				<span
					aria-hidden="true"
					className={`size-2.5 border-r-2 border-b-2 ${expanded ? "rotate-[225deg]" : "rotate-45"}`}
				/>
			</button>
		</article>
	);
}

export default function UniversityDirectory({
	locale,
	items,
	openForum,
	copy,
	loadError,
	retrying,
	onRetry,
}: {
	locale: Locale;
	items: PublicUniversitySummary[];
	openForum: boolean;
	copy: Copy;
	loadError: boolean;
	retrying: boolean;
	onRetry: () => void;
}) {
	const { common } = localeRoute.useLoaderData().t;
	const heading = useRouteHeadingFocus();
	const [filter, setFilter] = useState<Filter>("all");
	const [expanded, setExpanded] = useState<string | null>(null);
	const visible = items.filter(
		(university) => filter === "all" || university.sector === filter,
	);
	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-[98px] pb-11 lg:pt-[122px] lg:pb-24">
				<Container>
					<h1
						ref={heading}
						tabIndex={-1}
						className="w-fit font-display text-[40px] font-semibold leading-[47px] lg:text-[64px] lg:leading-[75px]"
					>
						{common.mobileNavigation.destinations.universities}
					</h1>
					<p className="mt-3 max-w-[28ch] text-base leading-[25px] text-muted lg:mt-4 lg:max-w-none lg:text-xl lg:leading-[31px]">
						{copy.intro}
					</p>
					{loadError ? (
						<div
							role="alert"
							aria-busy={retrying}
							className="mt-8 rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8"
						>
							<h2 className="font-display text-2xl font-semibold">
								{copy.loadErrorTitle}
							</h2>
							<p className="mt-2 text-muted">{copy.loadErrorBody}</p>
							<button
								type="button"
								disabled={retrying}
								onClick={onRetry}
								className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60"
							>
								{retrying ? copy.retrying : copy.retry}
							</button>
						</div>
					) : items.length === 0 ? (
						<div
							role="status"
							className="mt-8 rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8"
						>
							<h2 className="font-display text-2xl font-semibold">
								{copy.emptyTitle}
							</h2>
							<p className="mt-2 text-muted">{copy.emptyBody}</p>
						</div>
					) : (
						<>
							<fieldset className="mt-7 flex flex-wrap gap-2 lg:mt-10 lg:gap-3">
								<legend className="sr-only">{copy.filter}</legend>
								{(["all", "public", "private"] as const).map((sector) => (
									<button
										type="button"
										key={sector}
										aria-pressed={filter === sector}
										onClick={() => setFilter(sector)}
										className="min-h-11 min-w-[76px] rounded-leaf border-2 border-btn-primary-bg bg-bg px-3 text-sm font-bold text-btn-primary-bg hover:underline aria-pressed:bg-btn-primary-bg aria-pressed:text-btn-primary-text lg:min-h-12 lg:min-w-[88px] lg:px-5 lg:text-base"
									>
										{copy[sector]}
									</button>
								))}
							</fieldset>
							{visible.length === 0 ? (
								<div
									role="status"
									className="mt-8 rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8"
								>
									<h2 className="font-display text-2xl font-semibold">
										{copy.noMatchesTitle}
									</h2>
									<p className="mt-2 text-muted">{copy.noMatchesBody}</p>
									<button
										type="button"
										onClick={() => setFilter("all")}
										className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
									>
										{copy.showAll}
									</button>
								</div>
							) : (
								<ul className="mt-8 grid gap-5 lg:mt-[34px] lg:auto-rows-fr lg:grid-cols-2 lg:gap-6">
									{visible.map((university) => (
										<li
											key={university.id}
											className="flex lg:even:[--radius-campus:24px_8px]"
										>
											<UniversityCard
												university={university}
												copy={copy}
												locale={locale}
												openForum={openForum}
												expanded={expanded === university.slug}
												onToggle={() =>
													setExpanded((current) =>
														current === university.slug
															? null
															: university.slug,
													)
												}
											/>
										</li>
									))}
								</ul>
							)}
						</>
					)}
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
