import {
	createFileRoute,
	getRouteApi,
	useRouter,
} from "@tanstack/react-router";
import { useState } from "react";
import Footer from "../../../components/footer/Footer";
import Header from "../../../components/header/Header";
import Container from "../../../components/ui/Container";
import UniversityDirectory from "../../../components/universities/UniversityDirectory.tsx";
import BaseLayout from "../../../layouts/BaseLayout";
import { getTranslations } from "../../../lib/locale";
import {
	fetchUniversityDirectory,
	type PublicUniversitySummary,
} from "../../../lib/universityCatalog";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createFileRoute("/{-$locale}/universities/")({
	validateSearch: (search: Record<string, unknown>): { view?: "forum" } =>
		search.view === "forum" ? { view: "forum" } : {},
	component: UniversityDirectoryRoute,
	errorComponent: UniversityDirectoryErrorBoundary,
	loader: async ({ context: { locale }, abortController }) => {
		const [t, directory] = await Promise.all([
			getTranslations(locale, ["common", "universityDirectory"]),
			fetchUniversityDirectory(locale, {
				signal: abortController.signal,
			}).then(
				(result) => ({ ok: true as const, items: result.items }),
				() => ({ ok: false as const, items: [] as PublicUniversitySummary[] }),
			),
		]);
		return {
			locale,
			t,
			items: directory.items,
			loadError: !directory.ok,
		};
	},
	head: ({ loaderData }) => ({
		meta: loaderData
			? [
					{
						title: `${loaderData.t.common.header.universities} · KudaDalje.info`,
					},
				]
			: [],
	}),
});

function UniversityDirectoryRoute() {
	const { view } = Route.useSearch();
	const { locale, t, items, loadError } = Route.useLoaderData();
	const router = useRouter();
	const [retrying, setRetrying] = useState(false);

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
		<UniversityDirectory
			locale={locale}
			items={items}
			copy={t.universityDirectory}
			openForum={view === "forum"}
			loadError={loadError}
			retrying={retrying}
			onRetry={() => void handleRetry()}
		/>
	);
}

function UniversityDirectoryErrorBoundary() {
	const { locale } = localeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const router = useRouter();
	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="min-h-dvh pt-[98px] pb-11 lg:pt-[122px] lg:pb-24">
				<Container>
					<h1 className="w-fit font-display text-[40px] font-semibold leading-[47px] lg:text-[64px] lg:leading-[75px]">
						{common.mobileNavigation.destinations.universities}
					</h1>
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
