import { useState, useSyncExternalStore } from "react";
import {
	type ComparisonCategory,
	type ComparisonCopy,
	resolveSelection,
} from "../../data/comparison";
import type { ProgramParams } from "../../data/programs";
import BaseLayout from "../../layouts/BaseLayout";
import type { Locale } from "../../lib/locale";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import ComparisonResults from "./ComparisonResults";
import ProgramSelector, { type SelectorState } from "./ProgramSelector";

const desktopQuery = "(min-width: 64rem)";
function subscribe(listener: () => void) {
	const media = window.matchMedia(desktopQuery);
	media.addEventListener("change", listener);
	return () => media.removeEventListener("change", listener);
}

export default function ComparePage({
	locale,
	t,
	initialProgram,
}: {
	locale: Locale;
	t: ComparisonCopy;
	initialProgram?: ProgramParams;
}) {
	const heading = useRouteHeadingFocus();
	const desktop = useSyncExternalStore(
		subscribe,
		() => window.matchMedia(desktopQuery).matches,
		() => false,
	);
	const copy = t.compare;
	const [first, setFirst] = useState<SelectorState>(() => ({
		selection: resolveSelection(initialProgram, locale)?.params ?? {},
	}));
	const [second, setSecond] = useState<SelectorState>({ selection: {} });
	const [category, setCategory] = useState<ComparisonCategory>("overview");
	const [announcement, setAnnouncement] = useState<{
		locale: Locale;
		message: string;
	}>();
	const announce = (message: string) => setAnnouncement({ locale, message });
	const a = resolveSelection(first.selection, locale);
	const b = resolveSelection(second.selection, locale);
	const shared = { desktop, locale, copy, announce };
	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-24 pb-16 text-text wrap-anywhere lg:pt-32 lg:pb-26">
				<Container>
					<h1
						ref={heading}
						tabIndex={-1}
						className="font-display text-[40px] font-semibold leading-[1.17] lg:text-[60px]"
					>
						{copy.title}
					</h1>
					<p className="mt-3 text-lg text-muted lg:text-[19px]">{copy.intro}</p>
					<div className="mt-7 grid gap-3 lg:mt-10 lg:grid-cols-2 lg:gap-6">
						<ProgramSelector
							{...shared}
							title={copy.first}
							state={first}
							setState={setFirst}
							offering={a}
							excluded={second.original ?? second.selection}
						/>
						<ProgramSelector
							{...shared}
							title={copy.second}
							state={second}
							setState={setSecond}
							offering={b}
							excluded={first.original ?? first.selection}
						/>
					</div>
					<div aria-live="polite" aria-atomic="true">
						<span className="sr-only">
							{announcement?.locale === locale ? announcement.message : null}{" "}
							{a && b ? copy.ready : null}
						</span>
						{Boolean(a) !== Boolean(b) && (
							<p className="mt-6 text-center font-bold text-muted">
								{copy.remaining}
							</p>
						)}
					</div>
					{a && b && (
						<ComparisonResults
							programs={[a.data, b.data]}
							t={t}
							locale={locale}
							desktop={desktop}
							category={category}
							setCategory={setCategory}
						/>
					)}
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
