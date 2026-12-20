import { getRouteApi, Link } from "@tanstack/react-router";
import { localizeHref } from "../../data/navigation";
import BaseLayout from "../../layouts/BaseLayout";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import { useOpenCookiePreferences } from "../cookies/CookiePreferences";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import LegalContents, { LegalAnchor } from "./LegalContents";

export type LegalSection = {
	id: string;
	heading: string;
	paragraphs: string[];
	items?: string[];
	googlePrivacy?: string;
	googleTerms?: string;
	mapsTerms?: string;
};

type LegalDocument = {
	title: string;
	description: string;
	introduction: string;
	sections: LegalSection[];
};

export function legalMeta(copy?: LegalDocument) {
	return copy
		? [
				{ title: `${copy.title} · KudaDalje.info` },
				{ name: "description", content: copy.description },
			]
		: [];
}

const rootRoute = getRouteApi("__root__");
const action =
	"inline-flex min-h-11 min-w-11 items-center gap-2 font-bold text-muted underline underline-offset-4 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-4";

export default function LegalPageLayout({
	document: copy,
	revision,
}: {
	document: LegalDocument;
	revision: string;
}) {
	const {
		locale,
		t: { common },
	} = rootRoute.useLoaderData();
	const heading = useRouteHeadingFocus();
	const openPreferences = useOpenCookiePreferences();
	// ICU versions disagree on Bosnian month names and punctuation.
	const [year, month, day] = revision.split("-").map(Number);
	const date =
		locale === "bs"
			? `${day}. ${month}. ${year}.`
			: new Intl.DateTimeFormat("en-GB", {
					dateStyle: "long",
					timeZone: "UTC",
				}).format(new Date(revision));
	return (
		<BaseLayout>
			<Header />
			<main className="academic-pattern-page wrap-anywhere pt-25 pb-12 lg:pt-34 lg:pb-20">
				<Container>
					<h1
						id="top"
						ref={heading}
						tabIndex={-1}
						className="scroll-mt-25 font-display text-[40px] leading-[1.1] font-semibold lg:scroll-mt-34 lg:text-6xl"
					>
						{copy.title}
					</h1>
					<p className="mt-3 text-sm text-muted lg:text-[15px]">
						{common.legal.updated} · <time dateTime={revision}>{date}</time>
					</p>
					<p className="mt-4 max-w-[72ch] text-lg leading-relaxed lg:text-xl">
						{copy.introduction}
					</p>
					<div className="mt-8 grid items-start gap-8 lg:mt-12 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
						<LegalContents
							label={common.legal.contents}
							sections={copy.sections}
						/>
						<article
							aria-labelledby="top"
							className="grid min-w-0 max-w-[72ch] gap-8 text-base leading-[1.65] lg:gap-12 lg:text-lg lg:leading-[1.7]"
						>
							{copy.sections.map(
								(
									{
										id,
										heading,
										paragraphs,
										items,
										googlePrivacy,
										googleTerms,
										mapsTerms,
									},
									index,
								) => (
									<section key={id} className="space-y-3">
										<h2
											id={id}
											tabIndex={-1}
											className="scroll-mt-21 font-display text-[27px] leading-[1.2] font-semibold lg:scroll-mt-24 lg:text-[34px]"
										>
											{`${index + 1}. ${heading}`}
										</h2>
										{paragraphs.map((text) => (
											<p key={text}>{text}</p>
										))}
										{items && (
											<ul className="list-disc space-y-2 pl-6 marker:text-muted">
												{items.map((text) => (
													<li key={text}>{text}</li>
												))}
											</ul>
										)}
										{googlePrivacy && (
											<a
												className={action}
												href="https://policies.google.com/privacy"
											>
												{googlePrivacy}
											</a>
										)}
										{googleTerms && mapsTerms && (
											<div className="flex flex-wrap gap-x-6">
												<a
													className={action}
													href="https://policies.google.com/terms"
												>
													{googleTerms}
												</a>
												<a
													className={action}
													href="https://www.google.com/help/terms_maps/"
												>
													{mapsTerms}
												</a>
											</div>
										)}
										{id === "cookies" && (
											<button
												type="button"
												className={`cursor-pointer ${action}`}
												aria-haspopup="dialog"
												onClick={openPreferences}
											>
												{common.cookies.settings}
											</button>
										)}
										{id === "contact" && (
											<div className="flex flex-wrap gap-x-6">
												<a href="mailto:info@kudadalje.info" className={action}>
													info@kudadalje.info
												</a>
												<Link
													to={localizeHref("/contact", locale)}
													className={action}
												>
													{common.legal.contact}
												</Link>
											</div>
										)}
									</section>
								),
							)}
							<LegalAnchor id="top" className={`justify-self-start ${action}`}>
								<span aria-hidden="true">↑</span>
								{common.legal.backToTop}
							</LegalAnchor>
						</article>
					</div>
				</Container>
			</main>
			<Footer />
		</BaseLayout>
	);
}
