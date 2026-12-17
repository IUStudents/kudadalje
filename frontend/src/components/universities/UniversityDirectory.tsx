import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type University, universitiesData } from "../../data/universities";
import BaseLayout from "../../layouts/BaseLayout";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import { Icon } from "../ui/Icon";

type Filter = "all" | University["type"];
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
	university: University;
	copy: Copy;
	locale: Locale;
	openForum: boolean;
	expanded: boolean;
	onToggle: () => void;
}) {
	const destination = {
		to: "/{-$locale}/universities/$uni",
		params: {
			locale: locale === "en" ? "en" : undefined,
			uni: university.slug,
		},
		hash: openForum ? "forum" : undefined,
	} as const;
	const panelId = `more-${university.slug}`;
	const name = university.name[locale] || university.name.en;
	const location = university.location[locale] || university.location.en;
	const accreditation =
		university.accreditation[locale] || university.accreditation.en;

	return (
		<article className="flex flex-col rounded-campus border-[1.5px] border-sage bg-surface px-4 py-3.5 lg:min-h-[431px] lg:px-[22px] lg:pt-[18px]">
			<Link
				{...destination}
				className="group block rounded-campus focus-visible:outline-2 focus-visible:outline-offset-2"
			>
				<h2 className="font-display text-[28px] font-semibold leading-[34px] group-hover:underline lg:text-[32px] lg:leading-10">
					{name}
				</h2>
				<div className="mt-5 flex h-[138px] flex-col items-center justify-center gap-2 rounded-campus bg-campus-photo text-campus-caption lg:mt-[22px] lg:h-40">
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
				</div>
			</Link>
			<span
				data-type={university.type}
				className="mt-[18px] inline-flex min-h-7 min-w-[83px] items-center justify-center self-start rounded-[4px_12px] bg-campus-public data-[type=private]:bg-campus-private px-3 text-sm font-bold text-campus-ink"
			>
				{copy[university.type]}
			</span>
			<div id={panelId} className={expanded ? "block" : "hidden lg:block"}>
				<dl className="mt-[18px] grid gap-4 lg:mt-5 lg:grid-cols-2 lg:gap-6">
					<div>
						<dt className="text-sm font-medium leading-[22px] text-muted">
							{copy.location}
						</dt>
						<dd className="text-lg leading-7">{location}</dd>
					</div>
					<div>
						<dt className="text-sm font-medium leading-[22px] text-muted">
							{copy.accreditation}
						</dt>
						<dd className="text-lg leading-7">{accreditation}</dd>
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
	openForum,
}: {
	openForum: boolean;
}) {
	const { locale } = localeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"universityDirectory">;
	} | null>(null);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["universityDirectory"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error(
						"Failed to load university directory translations",
						error,
					);
			});
		return () => {
			active = false;
		};
	}, [locale]);

	const heading = useRouteHeadingFocus();
	const [filter, setFilter] = useState<Filter>("all");
	const [expanded, setExpanded] = useState<University["slug"] | null>(null);
	if (loaded?.locale !== locale) return null;
	const copy = loaded.t.universityDirectory;
	const visible = universitiesData.filter(
		(university) => filter === "all" || university.type === filter,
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
					<fieldset className="mt-7 flex flex-wrap gap-2 lg:mt-10 lg:gap-3">
						<legend className="sr-only">{copy.filter}</legend>
						{(["all", "public", "private"] as const).map((type) => (
							<button
								type="button"
								key={type}
								aria-pressed={filter === type}
								onClick={() => setFilter(type)}
								className="min-h-11 min-w-[76px] rounded-leaf border-2 border-btn-primary-bg bg-bg px-3 text-sm font-bold text-btn-primary-bg hover:underline aria-pressed:bg-btn-primary-bg aria-pressed:text-btn-primary-text lg:min-h-12 lg:min-w-[88px] lg:px-5 lg:text-base"
							>
								{copy[type]}
							</button>
						))}
					</fieldset>
					<ul className="mt-8 grid gap-5 lg:mt-[34px] lg:grid-cols-2 lg:gap-6">
						{visible.map((university) => (
							<li
								key={university.slug}
								className="lg:even:[--radius-campus:24px_8px]"
							>
								<UniversityCard
									university={university}
									copy={copy}
									locale={locale}
									openForum={openForum}
									expanded={expanded === university.slug}
									onToggle={() =>
										setExpanded((current) =>
											current === university.slug ? null : university.slug,
										)
									}
								/>
							</li>
						))}
					</ul>
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
