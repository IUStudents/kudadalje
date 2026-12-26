import { useQueryClient } from "@tanstack/react-query";
import {
	getRouteApi,
	Link,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import BaseLayout from "../../layouts/BaseLayout";
import { UnauthenticatedError } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { resolveBookmarkIntent } from "../../lib/bookmarkIntent";
import {
	pendingBookmarkKeys,
	removeMyBookmark,
	runBookmarkWrite,
	saveMyBookmark,
	subscribeBookmarkWrites,
} from "../../lib/bookmarks";
import {
	type BookmarkKeysResponse,
	type BookmarkTarget,
	bookmarkQueryKey,
	bookmarkTargetKey,
	updateBookmarkKeys,
} from "../../lib/bookmarkTarget";
import type { CampusMapsConfig } from "../../lib/campusMapsConfig";
import type { Locale, Translations } from "../../lib/locale.ts";
import { programReturnTarget } from "../../lib/navigationHistory";
import type { PublicUniversityDetail } from "../../lib/universityCatalog";
import { useBookmarks } from "../../lib/useBookmarks";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import BookmarkButton, { type BookmarkControl } from "../ui/BookmarkButton";
import Container from "../ui/Container";
import CampusOverview from "./CampusOverview";
import FacultyPrograms from "./FacultyPrograms";
import UniversityForum from "./UniversityForum";

const localeRoute = getRouteApi("/{-$locale}");

type UniversityDetailProps = {
	university: PublicUniversityDetail | null;
	loadError: boolean;
	retrying: boolean;
	onRetry: () => void;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
	mapsConfig: CampusMapsConfig;
};

function statusControl(status: BookmarkControl["status"]): BookmarkControl {
	if (status === "guest" || status === "ready")
		throw new Error("Guest bookmark controls require a validated intent");
	return { status };
}

export default function UniversityDetail({
	university,
	loadError,
	retrying,
	onRetry,
	locale,
	t,
	mapsConfig,
}: UniversityDetailProps) {
	const { universityDetail: detailCopy } = t;
	const slug = university?.slug ?? "";
	const heading = useRouteHeadingFocus();
	const programAnchor = useLocation({ select: programReturnTarget });
	const rawBookmarkIntent = useLocation({
		select: (location) => location.state.bookmarkIntent,
	});
	const navigate = useNavigate();
	const auth = useAuth();
	const client = useQueryClient();
	const bookmarkLocator = university
		? ({ type: "university", universitySlug: university.slug } as const)
		: null;
	const bookmarkVisit = useBookmarks(bookmarkLocator);
	const ownerId = auth.isAuthenticated && auth.user ? auth.user.id : undefined;
	const queryKey =
		ownerId && bookmarkLocator
			? bookmarkQueryKey(ownerId, bookmarkLocator)
			: undefined;
	const statusResponse = queryKey
		? client.getQueryData<BookmarkKeysResponse>(queryKey)
		: undefined;
	const pendingTargetKeys = useSyncExternalStore(
		useCallback(
			(listener) => subscribeBookmarkWrites(client, listener),
			[client],
		),
		useCallback(
			() => (ownerId ? pendingBookmarkKeys(client, ownerId) : ""),
			[client, ownerId],
		),
		() => "",
	);
	const pendingTargets = useMemo(
		() => new Set(pendingTargetKeys ? pendingTargetKeys.split("|") : []),
		[pendingTargetKeys],
	);
	const [feedback, setFeedback] = useState<{
		key: string;
		message: string;
	} | null>(null);
	const consumedIntent = useRef(false);
	const { bookmark } = localeRoute.useLoaderData().t.common;

	const clearBookmarkIntent = useCallback(() => {
		void navigate({ state: {}, replace: true });
	}, [navigate]);

	const programBookmark = useCallback(
		(
			facultySlug: string,
			programSlug: string,
			name: string,
			anchor: string,
		): BookmarkControl => {
			if (!slug) return { status: "unavailable" };
			if (bookmarkVisit.status === "guest") {
				return {
					status: "guest",
					intent: {
						locator: {
							type: "program",
							universitySlug: slug,
							facultySlug,
							programSlug,
						},
						source: "university",
						faculty: facultySlug,
						anchor,
						label: name,
					},
				};
			}
			if (
				bookmarkVisit.status !== "ready" &&
				bookmarkVisit.status !== "pending"
			)
				return statusControl(bookmarkVisit.status);
			const program = statusResponse?.programs.find(
				(item) =>
					item.facultySlug === facultySlug && item.programSlug === programSlug,
			);
			if (!program || !ownerId || !queryKey) return { status: "unavailable" };
			const target: BookmarkTarget = { type: "program", id: program.id };
			const pending = pendingTargets.has(bookmarkTargetKey(target));
			return {
				status: "ready",
				saved: program.saved,
				pending,
				feedback:
					feedback?.key === `program:${facultySlug}:${programSlug}`
						? feedback.message
						: undefined,
				onActivate: async () => {
					const current = client.getQueryData<BookmarkKeysResponse>(queryKey);
					const currentProgram = current?.programs.find(
						(item) => item.id === target.id,
					);
					if (!current || !currentProgram) return;
					const previous = currentProgram.saved;
					const desired = !previous;
					client.setQueryData<BookmarkKeysResponse>(queryKey, (value) =>
						value ? updateBookmarkKeys(value, target, desired) : value,
					);
					try {
						await runBookmarkWrite<BookmarkTarget & { saved: boolean }>(
							client,
							ownerId,
							target,
							slug,
							desired
								? () => saveMyBookmark(target)
								: () => removeMyBookmark(target),
						);
					} catch (error) {
						client.setQueryData<BookmarkKeysResponse>(queryKey, (value) =>
							value ? updateBookmarkKeys(value, target, previous) : value,
						);
						if (error instanceof UnauthenticatedError) auth.expireSession();
						throw error;
					}
				},
			};
		},
		[
			auth,
			bookmarkVisit.status,
			client,
			feedback,
			ownerId,
			pendingTargets,
			queryKey,
			slug,
			statusResponse,
		],
	);

	const universityBookmark = useMemo<BookmarkControl>(() => {
		if (!bookmarkLocator || !university) return { status: "unavailable" };
		if (bookmarkVisit.status === "guest") {
			return {
				status: "guest",
				intent: {
					locator: bookmarkLocator,
					source: "university",
					label: university.name,
				},
			};
		}
		if (
			bookmarkVisit.status === "ready" ||
			bookmarkVisit.status === "pending"
		) {
			return {
				status: "ready",
				saved: bookmarkVisit.saved,
				pending: bookmarkVisit.status === "pending",
				feedback: feedback?.key === "university" ? feedback.message : undefined,
				onActivate: () => bookmarkVisit.setSaved(!bookmarkVisit.saved),
			};
		}
		return statusControl(bookmarkVisit.status);
	}, [bookmarkLocator, bookmarkVisit, feedback, university]);

	const resolvedIntent = useMemo(
		() => resolveBookmarkIntent(rawBookmarkIntent, locale),
		[locale, rawBookmarkIntent],
	);
	useEffect(() => {
		if (consumedIntent.current || !rawBookmarkIntent || !university) return;
		if (!resolvedIntent) {
			consumedIntent.current = true;
			clearBookmarkIntent();
			return;
		}
		const universityTarget =
			resolvedIntent.source === "university" &&
			resolvedIntent.locator.type === "university" &&
			resolvedIntent.locator.universitySlug === slug;
		const programTarget =
			resolvedIntent.source === "university" &&
			resolvedIntent.locator.type === "program" &&
			resolvedIntent.locator.universitySlug === slug;
		if (!universityTarget && !programTarget) return;
		if (
			bookmarkVisit.status === "checking" ||
			bookmarkVisit.status === "loading"
		)
			return;
		consumedIntent.current = true;
		const finish = () => clearBookmarkIntent();
		const save = async () => {
			try {
				if (
					bookmarkVisit.status === "failed" ||
					bookmarkVisit.status === "unavailable"
				) {
					setFeedback({
						key: universityTarget ? "university" : "program",
						message:
							bookmarkVisit.status === "failed"
								? bookmark.readFailure
								: bookmark.unavailable,
					});
					return;
				}
				if (universityTarget) {
					if (!bookmarkVisit.saved) {
						await bookmarkVisit.setSaved(true);
						setFeedback({ key: "university", message: bookmark.added });
					}
					return;
				}
				const program = resolvedIntent.locator;
				if (program.type !== "program") return;
				const control = programBookmark(
					program.facultySlug,
					program.programSlug,
					resolvedIntent.name,
					resolvedIntent.anchor ?? `program-${program.programSlug}`,
				);
				if (control.status !== "ready" || control.pending) return;
				if (!control.saved) {
					await control.onActivate();
					setFeedback({
						key: `program:${program.facultySlug}:${program.programSlug}`,
						message: bookmark.added,
					});
				}
			} catch {
				setFeedback({
					key: universityTarget
						? "university"
						: `program:${resolvedIntent.locator.type === "program" ? `${resolvedIntent.locator.facultySlug}:${resolvedIntent.locator.programSlug}` : ""}`,
					message: bookmark.writeFailure,
				});
			} finally {
				finish();
			}
		};
		void save();
	}, [
		bookmark,
		bookmarkVisit,
		clearBookmarkIntent,
		programBookmark,
		rawBookmarkIntent,
		resolvedIntent,
		slug,
		university,
	]);

	useEffect(() => {
		if (programAnchor) {
			document
				.getElementById(programAnchor)
				?.querySelector("a")
				?.focus({ preventScroll: true });
		}
	}, [programAnchor]);

	const backParams = { locale: locale === "en" ? "en" : undefined } as const;

	if (loadError || !university) {
		return (
			<BaseLayout>
				<Header locale={locale} />
				<main className="min-h-dvh pt-[80px] pb-16 lg:pt-[96px] lg:pb-24">
					<Container>
						<div className="pt-6">
							<Link
								to="/{-$locale}/universities"
								params={backParams}
								className="inline-flex min-h-11 items-center gap-2 rounded-leaf px-3 font-sans text-base font-bold text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
							>
								<span aria-hidden="true">‹</span>{" "}
								{detailCopy.backToUniversities}
							</Link>
						</div>
						<div
							role="alert"
							aria-busy={retrying}
							className="mt-6 rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8"
						>
							<h1
								ref={heading}
								tabIndex={-1}
								className="font-display text-[32px] font-semibold leading-[38px] lg:text-[40px] lg:leading-[47px]"
							>
								{detailCopy.loadErrorTitle}
							</h1>
							<p className="mt-3 text-lg text-muted">
								{detailCopy.loadErrorBody}
							</p>
							<button
								type="button"
								disabled={retrying}
								onClick={onRetry}
								className="mt-6 inline-flex min-h-11 cursor-pointer items-center rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60"
							>
								{retrying ? detailCopy.retrying : detailCopy.retry}
							</button>
						</div>
					</Container>
				</main>
				<Footer locale={locale} />
			</BaseLayout>
		);
	}

	const aboutText = university.about?.trim();
	const shortLabel = university.code.trim() || university.name;

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="flex min-h-dvh flex-col pt-[80px] lg:pt-[96px]">
				<Container>
					<div className="pt-6">
						<Link
							to="/{-$locale}/universities"
							params={backParams}
							className="inline-flex min-h-11 items-center gap-2 rounded-leaf px-3 font-sans text-base font-bold text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
						>
							<span aria-hidden="true">‹</span> {detailCopy.backToUniversities}
						</Link>
					</div>

					<div className="mt-4 flex items-start justify-between gap-3">
						<h1
							ref={programAnchor ? undefined : heading}
							tabIndex={-1}
							className="min-w-0 wrap-anywhere font-display text-[32px] font-semibold leading-[38px] text-text lg:text-[48px] lg:leading-[56px]"
						>
							{university.name}
						</h1>
						<BookmarkButton
							variant="compact"
							name={university.name}
							bookmark={universityBookmark}
						/>
					</div>
					{aboutText && (
						<p className="mt-4 max-w-[70ch] text-base leading-relaxed text-muted lg:text-lg">
							{aboutText}
						</p>
					)}
					{bookmarkVisit.status === "failed" && (
						<p role="alert" className="mt-3 text-sm font-semibold text-danger">
							{bookmark.readFailure}
						</p>
					)}

					<CampusOverview
						university={university}
						locale={locale}
						copy={detailCopy}
						mapsConfig={mapsConfig}
					/>

					<FacultyPrograms
						university={university}
						locale={locale}
						t={t}
						bookmarkForProgram={programBookmark}
					/>
					<span className="sr-only" role="status">
						{feedback?.message}
					</span>
				</Container>
				<UniversityForum
					slug={university.slug}
					uniName={shortLabel}
					locale={locale}
					t={t}
				/>
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
