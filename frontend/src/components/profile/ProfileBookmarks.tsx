import { useEffect, useRef } from "react";
import BookmarkButton from "../ui/BookmarkButton";
import EmptyState from "./EmptyState";

export type ProfileBookmarkCard = {
	key: string;
	kind: string;
	name: string;
	href: string;
	meta: string;
	removable: boolean;
	pending?: boolean;
};

export type ProfileBookmarksProps = {
	items: ProfileBookmarkCard[];
	emptyTitle: string;
	emptyDescription: string;
	emptyAction: string;
	emptyHref: string;
	removedId?: string;
	feedbackMessage?: string;
	removedMessage: string;
	undoLabel: string;
	undoPending?: boolean;
	loadMoreLabel: string;
	loadingMoreLabel: string;
	loadMoreError: string;
	retryLabel: string;
	hasNextPage: boolean;
	isLoadingMore: boolean;
	loadMoreFailed: boolean;
	onRemove: (key: string) => Promise<void> | void;
	onUndo: () => Promise<void> | void;
	onLoadMore: () => Promise<void> | void;
};

export default function ProfileBookmarks(props?: ProfileBookmarksProps) {
	const undo = useRef<HTMLButtonElement>(null);
	const restored = useRef<string | undefined>(undefined);

	useEffect(() => {
		if (props?.removedId) undo.current?.focus();
		else if (restored.current) {
			const controls = Array.from(
				document.querySelectorAll<HTMLElement>("[data-profile-bookmark-id]"),
			);
			const restoredCard = controls.find(
				(card) => card.dataset.profileBookmarkId === restored.current,
			);
			restoredCard?.querySelector<HTMLButtonElement>("button")?.focus();
			restored.current = undefined;
		}
	}, [props?.removedId]);

	if (!props) return null;

	return (
		<>
			{props.items.length ? (
				<div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
					{props.items.map((item) => (
						<article
							id={`saved-${item.key}`}
							data-profile-bookmark-id={item.key}
							key={item.key}
							className="flex min-w-0 flex-col gap-3 rounded-campus border-[1.5px] border-sage bg-surface p-5 text-text lg:p-6"
						>
							<div className="flex items-center justify-between gap-2 text-sm font-bold text-muted">
								{item.kind}
								{item.removable && (
									<BookmarkButton
										variant="compact"
										name={item.name}
										bookmark={{
											status: "ready",
											saved: true,
											pending: item.pending ?? false,
											onActivate: () => props.onRemove(item.key),
										}}
									/>
								)}
							</div>
							<a
								href={item.href}
								className="flex min-h-11 flex-col justify-center hover:underline focus-visible:outline-2"
							>
								<h2 className="font-display text-[25px] font-semibold leading-tight">
									{item.name}
								</h2>
							</a>
							<p className="mt-auto text-sm text-muted">{item.meta}</p>
						</article>
					))}
				</div>
			) : !props.hasNextPage ? (
				<EmptyState
					title={props.emptyTitle}
					description={props.emptyDescription}
					action={props.emptyAction}
					href={props.emptyHref}
				/>
			) : null}
			<div role="status">
				{props.feedbackMessage && !props.removedId && (
					<span className="mt-3 block text-sm text-muted">
						{props.feedbackMessage}
					</span>
				)}
				{props.removedId && (
					<div className="mt-3 flex items-center gap-3 text-sm text-muted">
						{props.removedMessage}
						<button
							ref={undo}
							type="button"
							disabled={props.undoPending}
							onClick={() => {
								restored.current = props.removedId;
								void props.onUndo();
							}}
							className="min-h-11 cursor-pointer px-2 font-bold underline focus-visible:outline-2 disabled:cursor-wait disabled:opacity-60"
						>
							{props.undoLabel}
						</button>
					</div>
				)}
			</div>
			{props.hasNextPage && (
				<div className="mt-5 flex flex-col items-center gap-3">
					<button
						type="button"
						disabled={props.isLoadingMore}
						onClick={() => void props.onLoadMore()}
						className="inline-flex min-h-11 cursor-pointer items-center rounded-leaf border-[1.5px] border-muted bg-surface px-5 font-bold text-muted hover:bg-alt focus-visible:outline-2 disabled:cursor-wait disabled:opacity-60"
					>
						{props.isLoadingMore ? props.loadingMoreLabel : props.loadMoreLabel}
					</button>
					{props.loadMoreFailed && (
						<div
							role="alert"
							className="flex flex-wrap items-center justify-center gap-3 text-sm text-danger"
						>
							<span>{props.loadMoreError}</span>
							<button
								type="button"
								onClick={() => void props.onLoadMore()}
								className="min-h-11 cursor-pointer font-bold underline focus-visible:outline-2"
							>
								{props.retryLabel}
							</button>
						</div>
					)}
				</div>
			)}
		</>
	);
}
