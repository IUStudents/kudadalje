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
import { getUniversityBySlug } from "../../data/universities";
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
import type { Locale, Translations } from "../../lib/locale.ts";
import { programReturnTarget } from "../../lib/navigationHistory";
import { useBookmarks } from "../../lib/useBookmarks";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import BookmarkButton, { type BookmarkControl } from "../ui/BookmarkButton";
import Container from "../ui/Container";
import { Icon } from "../ui/Icon";
import CampusOverview from "./CampusOverview";
import FacultyPrograms from "./FacultyPrograms";
import UniversityForum from "./UniversityForum";

const localeRoute = getRouteApi("/{-$locale}");

type UniversityDetailProps = {
	uni: string;
	locale: Locale;
	t: Translations<"profile" | "universityDetail">;
};

function statusControl(status: BookmarkControl["status"]): BookmarkControl {
	if (status === "guest" || status === "ready")
		throw new Error("Guest bookmark controls require a validated intent");
	return { status };
}

export default function UniversityDetail({
	uni: slug,
	locale,
	t,
}: UniversityDetailProps) {
	const { universityDetail: detailCopy } = t;
	const university = getUniversityBySlug(slug);
	const heading = useRouteHeadingFocus();
	const programAnchor = useLocation({ select: programReturnTarget });
	const rawBookmarkIntent = useLocation({
		select: (location) => location.state.bookmarkIntent,
	});
	const navigate = useNavigate();
	const auth = useAuth();
	const client = useQueryClient();
	const bookmarkLocator = university
		? ({ type: "university", universitySlug: slug } as const)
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
		if (!bookmarkLocator) return { status: "unavailable" };
		if (bookmarkVisit.status === "guest") {
			return {
				status: "guest",
				intent: {
					locator: bookmarkLocator,
					source: "university",
					label:
						university?.fullName[locale] || university?.fullName.en || slug,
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
	}, [bookmarkLocator, bookmarkVisit, feedback, locale, slug, university]);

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

	if (!university) {
		return (
			<BaseLayout>
				<Header locale={locale} />
				<main className="min-h-dvh pt-[80px] pb-16 lg:pt-[96px] lg:pb-24">
					<Container>
						<h1
							ref={heading}
							tabIndex={-1}
							className="font-display text-[40px] font-semibold leading-[47px] text-text lg:text-[64px] lg:leading-[75px]"
						>
							{detailCopy.notFound.heading}
						</h1>
						<p className="mt-4 text-lg text-muted">
							{detailCopy.notFound.body}
						</p>
						<div className="mt-8">
							<Link
								to="/{-$locale}/universities"
								className="inline-flex min-h-11 items-center gap-2 rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:underline"
							>
								<Icon
									name="arrow-right"
									width={18}
									height={18}
									className="rotate-180"
								/>
								{detailCopy.notFound.backLink}
							</Link>
						</div>
					</Container>
				</main>
				<Footer locale={locale} />
			</BaseLayout>
		);
	}

	const uniName = university.name[locale] || university.name.en;
	const uniFullName = university.fullName[locale] || university.fullName.en;

	return (
		<BaseLayout>
			<Header locale={locale} />
			<main className="flex min-h-dvh flex-col pt-[80px] lg:pt-[96px]">
				<Container>
					<div className="pt-6">
						<Link
							to="/{-$locale}/universities"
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
							{uniFullName}
						</h1>
						<BookmarkButton
							variant="compact"
							name={uniFullName}
							bookmark={universityBookmark}
						/>
					</div>
					{bookmarkVisit.status === "failed" && (
						<p role="alert" className="mt-3 text-sm font-semibold text-danger">
							{bookmark.readFailure}
						</p>
					)}

					<CampusOverview
						university={university}
						locale={locale}
						copy={detailCopy}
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
				<UniversityForum slug={slug} uniName={uniName} locale={locale} t={t} />
			</main>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
