import { getRouteApi, Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { buildLoginRedirect } from "../../lib/authRedirect";
import type { BookmarkIntent } from "../../lib/bookmarkIntent";
import type { Translations } from "../../lib/locale";
import { formatMessage } from "../../lib/quiz/format";
import { Icon } from "./Icon";

const localeRoute = getRouteApi("/{-$locale}");

export type BookmarkControl =
	| { status: "guest"; intent: BookmarkIntent }
	| {
			status: "checking" | "loading" | "failed" | "unavailable";
	  }
	| {
			status: "ready";
			saved: boolean;
			pending: boolean;
			onActivate: () => Promise<void> | void;
			feedback?: string;
	  };

type BookmarkButtonProps = {
	name: string;
	bookmark: BookmarkControl;
} & (
	| { variant: "compact" }
	| {
			variant: "title";
			labels: Translations<"programDetail">["programDetail"]["bookmark"];
	  }
);

const className =
	"relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-leaf text-muted hover:text-text data-[saved=true]:text-btn-primary-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text disabled:cursor-default motion-safe:transition-[color,scale] motion-safe:duration-150 motion-safe:hover:scale-105 motion-safe:active:scale-95";

function stopActivation(event: React.SyntheticEvent) {
	event.preventDefault();
	event.stopPropagation();
}

function stopPropagation(event: React.SyntheticEvent) {
	event.stopPropagation();
}

export default function BookmarkButton(props: BookmarkButtonProps) {
	const { name, bookmark: control, variant } = props;
	const { locale } = localeRoute.useRouteContext();
	const { bookmark } = localeRoute.useLoaderData().t.common;
	const guestAnchor =
		control.status === "guest" ? control.intent.anchor : undefined;
	const redirect = useLocation({
		select: (location) =>
			buildLoginRedirect(
				location,
				guestAnchor ? { hash: guestAnchor } : undefined,
			),
	});
	const labels = variant === "title" ? props.labels : bookmark;
	const [notice, setNotice] = useState("");
	const button = useRef<HTMLButtonElement>(null);
	const saved = control.status === "ready" ? control.saved : undefined;
	const pending = control.status === "ready" && control.pending;
	const disabled = control.status !== "ready" || pending;
	const action = saved ? labels.remove : labels.add;
	const feedback = control.status === "ready" ? control.feedback : undefined;

	useEffect(() => {
		if (!feedback) return;
		setNotice(feedback);
		const frame = requestAnimationFrame(() =>
			button.current?.focus({ preventScroll: true }),
		);
		return () => cancelAnimationFrame(frame);
	}, [feedback]);

	const content = (
		<Icon
			name={saved ? "bookmark" : "bookmark-outline"}
			className={variant === "title" ? "size-8 lg:size-9" : "size-6"}
		/>
	);

	if (control.status === "guest") {
		const signIn = formatMessage(bookmark.signIn, { name });
		return (
			<Link
				to="/{-$locale}/login"
				params={{ locale: locale === "en" ? "en" : undefined }}
				search={redirect ? { redirect } : {}}
				state={{ bookmarkIntent: control.intent }}
				className={className}
				aria-label={signIn}
				title={signIn}
				onClick={stopPropagation}
				onKeyDown={(event) => {
					if (event.key === "Enter" || event.key === " ")
						stopPropagation(event);
				}}
			>
				{content}
			</Link>
		);
	}

	const stateMessage =
		control.status === "checking" || control.status === "loading"
			? bookmark.checking
			: control.status === "unavailable"
				? bookmark.unavailable
				: bookmark.readFailure;
	const label = `${disabled ? stateMessage : action} · ${name}`;

	return (
		<>
			<button
				type="button"
				ref={button}
				disabled={disabled}
				data-saved={saved}
				className={className}
				aria-label={label}
				aria-pressed={saved === undefined ? undefined : saved}
				title={label}
				onClick={(event) => {
					stopActivation(event);
					if (disabled || control.status !== "ready") return;
					void Promise.resolve(control.onActivate())
						.then(() => {
							setNotice(
								formatMessage(saved ? bookmark.removed : bookmark.added, {
									name,
								}),
							);
						})
						.catch(() => setNotice(bookmark.writeFailure));
				}}
				onKeyDown={(event) => {
					if (event.key === "Enter" || event.key === " ") stopActivation(event);
				}}
			>
				{content}
			</button>
			<span className="sr-only" role="status">
				{notice}
			</span>
		</>
	);
}
