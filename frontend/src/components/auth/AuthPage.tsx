import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { authHrefs } from "../../data/navigation";
import BaseLayout from "../../layouts/BaseLayout";
import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import { link } from "../ui/FormField";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import useAuthModeTransition, { type Mode } from "./useAuthModeTransition";

/** Where focus goes once the incoming form has landed. */
const focusTargetId = (mode: Mode) =>
	mode === "signup" ? "auth-form-title" : "login-email";

// A switch remounts the page, so the incoming form's focus request survives
// as a module-scope flag rather than component state.
let pendingFocus = false;
const requestPendingFocus = () => {
	pendingFocus = true;
};
const takePendingFocus = () => {
	const was = pendingFocus;
	pendingFocus = false;
	return was;
};

export default function AuthPage({ mode }: { mode: Mode }) {
	const t = getTranslations(defaultLocale).auth;
	const { viewer, setPreview } = useDemoSession();
	const navigate = useNavigate();
	const heading = useRouteHeadingFocus();
	const { switchTo } = useAuthModeTransition({ mode });

	const signup = mode === "signup";
	const copy = t[mode];
	const nextMode: Mode = signup ? "login" : "signup";

	// A switch remounts the page, so focus the incoming form's first field on
	// mount only when the previous page was the partner route (the store is
	// left behind by useAuthModeTransition). Header links and history land on
	// the page heading instead, via the route focus hook above.
	// biome-ignore lint/correctness/useExhaustiveDependencies: mount only
	useEffect(() => {
		if (takePendingFocus()) {
			document
				.getElementById(focusTargetId(mode))
				?.focus({ preventScroll: true });
		}
	}, []);

	function switchModes() {
		requestPendingFocus();
		switchTo(nextMode);
	}

	// Account access is not wired up yet, so the forms only validate on this
	// device; submitting leaves the page where it is.
	function handleSubmit() {}

	return (
		<BaseLayout>
			<Header locale={defaultLocale} />
			<section
				aria-labelledby="auth-title"
				className="academic-pattern-page flex min-h-dvh flex-col justify-center pt-16 lg:px-5 lg:pt-18"
			>
				<Container
					data-layout={mode}
					className="auth-layout grid items-center gap-5 py-7 lg:gap-12 lg:px-0 lg:py-10"
				>
					<div className="auth-column hidden lg:block">
						<h1
							id="auth-title"
							ref={heading}
							tabIndex={-1}
							className="mt-3 w-fit rounded-sm font-display text-4xl leading-[1.12] font-semibold text-text focus-visible:outline-text lg:mt-6 lg:text-[56px]"
						>
							{copy.title}
						</h1>
						<p className="mt-6 max-w-[62ch] text-lg text-muted">{copy.intro}</p>
						<ul className="mt-6 grid gap-3">
							{copy.benefits.map((benefit) => (
								<li key={benefit} className="flex items-center gap-3">
									<span
										aria-hidden="true"
										className="grid size-8 shrink-0 place-items-center rounded-full bg-alt font-bold text-text"
									>
										✓
									</span>
									{benefit}
								</li>
							))}
						</ul>
					</div>

					<div className="auth-panel min-w-0">
						{signup ? (
							<RegisterForm
								className="auth-form"
								t={t}
								onSubmit={handleSubmit}
							/>
						) : (
							<LoginForm className="auth-form" t={t} onSubmit={handleSubmit} />
						)}
						{!signup && !viewer && (
							<button
								type="button"
								className="mt-4 min-h-11 w-full cursor-pointer rounded-leaf border-2 border-muted bg-surface px-4 py-2 font-bold text-text transition-colors hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2"
								onClick={() => {
									setPreview(true);
									void navigate({ to: "/dashboard" });
								}}
							>
								{t.login.demo}
							</button>
						)}
						<p className="mt-5 border-t border-sage pt-3 text-center text-muted">
							{copy.switchPrompt}{" "}
							<Link
								className={link}
								to={signup ? authHrefs.login : authHrefs.signup}
								onClick={(event) => {
									event.preventDefault();
									switchModes();
								}}
							>
								{copy.switchLink}
							</Link>
						</p>
					</div>
				</Container>
				<p role="status" className="sr-only">
					{`${copy.title} ${copy.formTitle}`}
				</p>
			</section>
			<Footer locale={defaultLocale} />
		</BaseLayout>
	);
}
