import { getRouteApi, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useDemoSession } from "../../lib/demoSession";
import type { Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { Icon } from "./Icon";

const localeRoute = getRouteApi("/{-$locale}");

type BookmarkButtonProps = {
	id: string;
	name: string;
	onRemoved?: (id: string) => void;
} & (
	| { variant: "compact" }
	| {
			variant: "title";
			labels: Translations<"programDetail">["programDetail"]["bookmark"];
	  }
);

const className =
	"relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-leaf text-muted hover:text-text data-[saved=true]:text-btn-primary-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text disabled:cursor-default motion-safe:transition-[color,scale] motion-safe:duration-150 motion-safe:hover:scale-105 motion-safe:active:scale-95";

export default function BookmarkButton(props: BookmarkButtonProps) {
	const { id, name, variant, onRemoved } = props;
	const { locale } = localeRoute.useRouteContext();
	const { bookmark } = localeRoute.useLoaderData().t.common;
	const { account, ready, toggleBookmark, takeBookmarkFocus } =
		useDemoSession();
	const saved = account?.bookmarks.includes(id) ?? false;
	const labels = variant === "title" ? props.labels : bookmark;
	const [notice, setNotice] = useState("");
	const button = useRef<HTMLButtonElement>(null);
	const selectedFaculty = useSearch({
		strict: false,
		select: (search) => (id.includes("/") ? undefined : search.faculty),
	});

	useEffect(() => {
		if (!saved) return;
		// Run after heading and program-link focus on the return route.
		const frame = requestAnimationFrame(() => {
			if (takeBookmarkFocus(id)) {
				button.current?.focus({ preventScroll: true });
				setNotice(formatMessage(bookmark.added, { name }));
			}
		});
		return () => cancelAnimationFrame(frame);
	}, [id, saved, takeBookmarkFocus, bookmark.added, name]);

	const content = (
		<Icon
			name={saved ? "bookmark" : "bookmark-outline"}
			className={variant === "title" ? "size-8 lg:size-9" : "size-6"}
		/>
	);
	if (ready && !account) {
		const signIn = formatMessage(bookmark.signIn, { name });
		return (
			<Link
				to="/{-$locale}/login"
				params={{ locale: locale === "en" ? "en" : undefined }}
				state={{
					bookmarkIntent: {
						key: id,
						origin: variant === "title" ? "program" : "university",
						faculty: selectedFaculty,
					},
				}}
				className={className}
				aria-label={signIn}
				title={signIn}
			>
				{content}
			</Link>
		);
	}
	const action = saved ? labels.remove : labels.add;
	return (
		<>
			<button
				type="button"
				ref={button}
				disabled={!ready}
				data-saved={saved}
				className={className}
				aria-label={`${onRemoved ? labels.remove : labels.add} · ${name}`}
				aria-pressed={onRemoved || !ready ? undefined : saved}
				title={`${action} · ${name}`}
				onClick={() => {
					toggleBookmark(id);
					if (saved && onRemoved) {
						onRemoved(id);
						return;
					}
					setNotice(
						formatMessage(saved ? bookmark.removed : bookmark.added, {
							name,
						}),
					);
				}}
			>
				{content}
			</button>
			{!onRemoved && (
				<span className="sr-only" role="status">
					{notice}
				</span>
			)}
		</>
	);
}
