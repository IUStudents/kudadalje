import {
	getRouteApi,
	Link,
	useHydrated,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import type { MouseEvent as ReactMouseEvent } from "react";
import { writeLocaleCookie } from "../../lib/localeCookie";

const rootRoute = getRouteApi("__root__");

export default function LanguageSwitch() {
	const { locale, t } = rootRoute.useLoaderData();
	const target = locale === "bs" ? "en" : "bs";
	const { languageCode, switchLanguage } = t.common.header;
	const hydrated = useHydrated();
	const navigate = useNavigate();
	const pathname = useLocation({ select: (location) => location.pathname });
	// Keep unmatched paths on their localized 404 page as well.
	const path =
		pathname.replace(/^\/en(?=\/|$)/, "").replace(/^\/+/, "/") || "/";
	const verification =
		/^\/(?:signup\/verification|settings\/account\/verify-email)\/?$/.test(
			path,
		);
	const destination =
		target === "bs" ? path : path === "/" ? "/en" : `/en${path}`;
	const onClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
		if (
			event.button !== 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		)
			return;
		event.preventDefault();
		writeLocaleCookie(target);
		void navigate({
			to: destination,
			search: verification ? (prev) => ({ ...prev, token: undefined }) : true,
			hash: hydrated ? true : undefined,
			state: ({ bookmarkIntent, forumIntent, registrationNotice }) => ({
				bookmarkIntent,
				forumIntent,
				registrationNotice,
			}),
			resetScroll: false,
			hashScrollIntoView: false,
		});
	};

	return (
		<Link
			to={destination}
			// Verification removes the token from browser history before the router catches up.
			search={verification ? (prev) => ({ ...prev, token: undefined }) : true}
			hash={hydrated ? true : undefined}
			onClick={onClick}
			state={({ bookmarkIntent, forumIntent, registrationNotice }) => ({
				bookmarkIntent,
				forumIntent,
				registrationNotice,
			})}
			resetScroll={false}
			hashScrollIntoView={false}
			hrefLang={target}
			aria-label={switchLanguage}
			title={switchLanguage}
			className="flex size-11 shrink-0 items-center justify-center rounded-xl font-sans text-[15px] font-bold text-icon no-underline transition-[filter,transform] hover:underline hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text active:scale-[0.97]"
		>
			{languageCode}
		</Link>
	);
}
