import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import type { ProgramParams } from "../../data/programs";
import BaseLayout from "../../layouts/BaseLayout";
import {
	ApiError,
	type CatalogProgram,
	catalogProgramOptions,
} from "../../lib/api";
import type { Locale, Translations } from "../../lib/locale";
import { formatMessage, formatTuition } from "../../lib/quiz/format";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import NotFound from "../NotFound";
import { primaryButtonClass } from "../quiz/quizStyles";
import Container from "../ui/Container";
import ProgramDetail, { type ProgramView } from "./ProgramDetail";

type Copy = Translations<"programDetail">["programDetail"];

export function catalogProgramToView(
	program: Pick<
		CatalogProgram,
		| "name"
		| "universityName"
		| "universityCode"
		| "facultyName"
		| "description"
		| "ects"
		| "tuitionBam"
		| "hasBudgetPlaces"
		| "durationSemesters"
		| "teachingLanguage"
		| "hasEntranceExam"
	>,
	{ remote }: Copy,
	locale: Locale,
	bookmarkKey?: string,
): ProgramView {
	const { durationSemesters, hasEntranceExam } = program;
	return {
		name: program.name,
		university: program.universityName,
		abbreviation: program.universityCode,
		faculty: program.facultyName,
		bookmarkKey,
		description: program.description,
		details: {
			ects: program.ects ?? undefined,
			tuition: formatTuition(remote.tuition, program, locale),
			duration:
				durationSemesters === null
					? undefined
					: formatMessage(remote.semesters, { count: durationSemesters }),
			language: remote.languages[program.teachingLanguage],
			entranceExam:
				hasEntranceExam === null
					? undefined
					: remote.exam[hasEntranceExam ? "yes" : "no"],
		},
	};
}

/** Program page for offerings that exist only in the database. */
export default function ApiProgramDetail({
	params,
	locale,
	copy,
}: {
	params: ProgramParams;
	locale: Locale;
	copy: Copy;
}) {
	const { uni, faculty, program: slug } = params;
	const { data, error, isFetching, refetch } = useQuery(
		catalogProgramOptions({ uni, faculty, program: slug }, locale),
	);
	const title = data && `${data.name} · ${data.universityCode}`;
	useEffect(() => {
		// The route has no name to put in the title until the request finishes.
		if (title) document.title = `${title} · KudaDalje.info`;
	}, [title]);

	if (data)
		return (
			<ProgramDetail
				uni={uni}
				faculty={faculty}
				slug={slug}
				locale={locale}
				program={catalogProgramToView(
					data,
					copy,
					locale,
					`${uni}/${faculty}/${slug}`,
				)}
				copy={copy}
			/>
		);
	// 400 means the address itself cannot belong to a program.
	if (error instanceof ApiError && [400, 404, 414].includes(error.status))
		return <NotFound />;

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-19 pb-16 text-text lg:pt-22 lg:pb-26">
				<Container>
					{error && !isFetching ? (
						<div role="alert" className="mt-14">
							<h1 className="font-display text-[40px] font-semibold leading-[1.17]">
								{copy.remote.errorTitle}
							</h1>
							<p className="mt-4 text-lg text-muted">{copy.remote.errorText}</p>
							<button
								type="button"
								onClick={() => void refetch()}
								className={`${primaryButtonClass} mt-6`}
							>
								{copy.remote.retry}
							</button>
						</div>
					) : (
						<div className="mt-14">
							<p role="status" className="sr-only">
								{copy.remote.loading}
							</p>
							<div
								aria-hidden="true"
								className="flex flex-col gap-6 motion-safe:animate-pulse"
							>
								<div className="h-14 max-w-xl rounded-leaf bg-alt" />
								<div className="h-6 max-w-sm rounded-leaf bg-alt" />
								<div className="mt-8 h-40 rounded-campus bg-alt" />
							</div>
						</div>
					)}
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
