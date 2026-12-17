import { Link } from "@tanstack/react-router";
import type { ProgramDetailData } from "../../data/programs";
import BaseLayout from "../../layouts/BaseLayout";
import type { Locale, Translations } from "../../lib/locale";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import BookmarkButton from "../universities/BookmarkButton";

type ProgramDetailProps = {
	uni: string;
	faculty: string;
	locale: Locale;
	program: ProgramDetailData;
	copy: Translations<"programDetail">["programDetail"];
};

const facts = ["tuition", "duration", "language", "entranceExam"] as const;
const sectionHeading =
	"mb-6 font-display text-[27px] font-semibold leading-[1.17] lg:text-[34px]";
const card = "rounded-campus border-[1.5px] border-sage bg-surface";

export default function ProgramDetail({
	uni,
	faculty,
	locale,
	program,
	copy,
}: ProgramDetailProps) {
	const heading = useRouteHeadingFocus();
	const { details } = program;
	const insight = details.verifiedInsight;

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-19 pb-16 text-text wrap-anywhere lg:pt-22 lg:pb-26">
				<Container>
					<Link
						to="/{-$locale}/universities/$uni"
						params={{ locale: locale === "en" ? "en" : undefined, uni }}
						search={{ faculty }}
						hash={`program-${program.id}`}
						className="inline-flex min-h-11 items-center gap-2 rounded-leaf font-bold text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
					>
						<span aria-hidden="true">‹</span>
						{copy.back} · {program.abbreviation} / {program.tabLabel}
					</Link>

					<div className="mt-6 grid justify-items-start lg:mt-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-10">
						<p className="text-[15px] font-bold text-muted">
							{copy.fields[program.field]}
						</p>
						<h1
							ref={heading}
							tabIndex={-1}
							className="mt-1 font-display text-[40px] font-semibold leading-[1.17] lg:col-start-1 lg:mt-2 lg:text-[60px]"
						>
							{program.name}
						</h1>
						<p className="mt-4 text-muted lg:col-start-1 lg:mt-6 lg:text-[19px]">
							{program.university} · {program.faculty}
						</p>
						<div className="mt-6 lg:col-start-2 lg:row-start-2 lg:mt-2 lg:self-center">
							<BookmarkButton
								id={program.bookmarkKey}
								name={program.name}
								labels={copy.bookmark}
							/>
						</div>
					</div>

					<section className="mt-12 lg:mt-17">
						<h2 className={sectionHeading}>{copy.study}</h2>
						<dl
							className={`${card} grid divide-y divide-sage px-4 py-1 lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:px-0 lg:py-5`}
						>
							{facts.map((key) => (
								<div key={key} className="py-1.5 lg:px-6 lg:py-0">
									<dt className="text-sm font-bold text-muted">
										{copy.facts[key]}
									</dt>
									<dd className="lg:mt-3 lg:text-[19px]">
										{details[key] || copy.unavailable}
									</dd>
								</div>
							))}
						</dl>
					</section>

					<section className="mt-10 lg:mt-14">
						<h2 className={sectionHeading}>{copy.prosAndCons}</h2>
						<div className="grid gap-3 lg:grid-cols-2 lg:gap-6">
							{(["pros", "cons"] as const).map((key) => {
								const items = details[key];
								return (
									<div
										key={key}
										className={`${card} p-4 text-[15px] text-muted lg:min-h-35 lg:text-[17px]`}
									>
										<h3 className="mb-3 flex items-center gap-3 font-display text-[19px] font-semibold text-text lg:mb-6">
											<span
												aria-hidden="true"
												className={`grid size-7.5 shrink-0 place-items-center rounded-full font-sans font-bold text-campus-ink ${key === "pros" ? "bg-campus-private" : "bg-campus-public"}`}
											>
												{key === "pros" ? "+" : "−"}
											</span>
											{copy[key]}
										</h3>
										{items?.length ? (
											<ul className="list-disc space-y-2 pl-5">
												{items.map((item) => (
													<li key={item}>{item}</li>
												))}
											</ul>
										) : (
											<p>{copy.pending}</p>
										)}
									</div>
								);
							})}
						</div>
					</section>

					{insight?.text && insight.source && insight.url && (
						<section className={`${card} mt-6 p-5`}>
							<h2 className="font-display text-[23px] font-semibold">
								{copy.insight}
							</h2>
							<p className="mt-4">{insight.text}</p>
							<a
								href={insight.url}
								className="mt-2 inline-flex min-h-11 items-center text-sm text-muted underline focus-visible:outline-2"
							>
								{copy.source} · {insight.source}
							</a>
						</section>
					)}
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
