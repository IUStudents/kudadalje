import {
	createFileRoute,
	getRouteApi,
	Link,
	notFound,
	useRouter,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Footer from "../../../components/footer/Footer";
import Header from "../../../components/header/Header";
import Container from "../../../components/ui/Container";
import { Icon } from "../../../components/ui/Icon";
import UniversityDetail from "../../../components/universities/UniversityDetail.tsx";
import BaseLayout from "../../../layouts/BaseLayout";
import {
	fetchCampusMapsConfig,
	primeCampusMapsConfig,
} from "../../../lib/campusMapsConfig";
import { isForumId } from "../../../lib/forum/intent";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../../lib/locale";
import { PublicApiNotFoundError } from "../../../lib/publicApi";
import {
	fetchUniversityDetail,
	type PublicUniversityDetail,
} from "../../../lib/universityCatalog";

const localeRoute = getRouteApi("/{-$locale}");

type NotFoundData = {
	locale: Locale;
	notFoundCopy: Translations<"universityDetail">["universityDetail"]["notFound"];
};

export const Route = createFileRoute("/{-$locale}/universities/$uni")({
	component: RouteComponent,
	notFoundComponent: UniversityNotFound,
	errorComponent: UniversityErrorBoundary,
	loader: async ({ params: { uni }, context: { locale }, abortController }) => {
		const [t, campusMaps, detail] = await Promise.all([
			getTranslations(locale, ["profile", "universityDetail"]),
			fetchCampusMapsConfig(),
			fetchUniversityDetail(uni, locale, {
				signal: abortController.signal,
			}).then(
				(university) => ({
					status: "ok" as const,
					university,
				}),
				(error) => ({
					status:
						error instanceof PublicApiNotFoundError
							? ("notFound" as const)
							: ("error" as const),
					university: null as PublicUniversityDetail | null,
				}),
			),
		]);
		if (detail.status === "notFound") {
			throw notFound({
				data: {
					locale,
					notFoundCopy: t.universityDetail.notFound,
				} satisfies NotFoundData,
			});
		}
		return {
			locale,
			t,
			campusMaps,
			university: detail.university,
			loadError: detail.status === "error",
		};
	},
	validateSearch: (
		search: Record<string, unknown>,
	): { faculty?: string; question?: string } => ({
		...(typeof search.faculty === "string" ? { faculty: search.faculty } : {}),
		...(isForumId(search.question) ? { question: search.question } : {}),
	}),
	head: ({ params, loaderData }) => {
		const name =
			loaderData?.university?.name ??
			loaderData?.t.universityDetail.loadErrorTitle ??
			params.uni;
		return {
			meta: [
				{
					title: `${name} · KudaDalje.info`,
				},
			],
		};
	},
});

function RouteComponent() {
	const { locale, t, campusMaps, university, loadError } =
		Route.useLoaderData();
	const router = useRouter();
	const [retrying, setRetrying] = useState(false);

	useEffect(() => {
		primeCampusMapsConfig(campusMaps);
	}, [campusMaps]);

	async function handleRetry() {
		if (retrying) return;
		setRetrying(true);
		try {
			await router.invalidate();
		} finally {
			setRetrying(false);
		}
	}

	return (
		<UniversityDetail
			university={university}
			loadError={loadError}
			retrying={retrying}
			onRetry={() => void handleRetry()}
			locale={locale}
			t={t}
			mapsConfig={campusMaps}
		/>
	);
}

function UniversityNotFound({ data }: { data?: unknown }) {
	const { locale: routeLocale } = localeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const typed =
		data && typeof data === "object" && "notFoundCopy" in data
			? (data as NotFoundData)
			: undefined;
	const locale = typed?.locale ?? routeLocale;
	const copy = typed?.notFoundCopy ?? common.notFound;
	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-[80px] pb-16 lg:pt-[96px] lg:pb-24">
				<Container>
					<h1 className="font-display text-[40px] font-semibold leading-[47px] text-text lg:text-[64px] lg:leading-[75px]">
						{copy.heading}
					</h1>
					<p className="mt-4 text-lg text-muted">{copy.body}</p>
					<div className="mt-8">
						<Link
							to="/{-$locale}/universities"
							params={{ locale: locale === "en" ? "en" : undefined }}
							className="inline-flex min-h-11 items-center gap-2 rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline"
						>
							<Icon
								name="arrow-right"
								width={18}
								height={18}
								className="rotate-180"
							/>
							{copy.backLink}
						</Link>
					</div>
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}

function UniversityErrorBoundary() {
	const { locale } = localeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const router = useRouter();
	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-[80px] pb-16 lg:pt-[96px] lg:pb-24">
				<Container>
					<div
						role="alert"
						className="mt-8 rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8"
					>
						<p className="text-lg font-medium">{common.catalogSearch.error}</p>
						<button
							type="button"
							onClick={() => void router.invalidate()}
							className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
						>
							{common.header.retry}
						</button>
					</div>
				</Container>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
