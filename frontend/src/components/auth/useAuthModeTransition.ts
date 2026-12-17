import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";

export type Mode = "login" | "signup";

const hrefOf = (mode: Mode) =>
	mode === "signup" ? "/{-$locale}/signup" : "/{-$locale}/login";

/**
 * Switches between the login and signup routes.
 *
 * `/login` and `/signup` are separate routes, so a switch remounts the page.
 * Navigation is immediate — there is no centre "park" choreography any more.
 * The incoming form still plays one small enter animation (a short fade plus a
 * 24px slide) from `.auth-panel` / `auth-panel-enter` in `global.css`, on the
 * initial load as well as after a switch.
 */
export default function useAuthModeTransition({ mode }: { mode: Mode }) {
	const navigate = useNavigate();

	const switchTo = useCallback(
		(next: Mode) => {
			if (next === mode) return;
			void navigate({
				to: hrefOf(next),
				params: (prev) => ({ ...prev }),
			});
		},
		[mode, navigate],
	);

	return { switchTo };
}
