import {
	getRouteApi,
	Link,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import BaseLayout from "../../layouts/BaseLayout";
import {
	ApiError,
	type LoginRequest,
	type RegisterRequest,
	register,
	UnauthenticatedError,
} from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { sanitizeRedirect } from "../../lib/authRedirect";
import { resolveBookmarkIntent } from "../../lib/bookmarkIntent";
import { resolveForumIntent } from "../../lib/forum/intent";
import type { Translations } from "../../lib/locale.ts";
import { formatMessage } from "../../lib/quiz/format";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus";
import Footer from "../footer/Footer";
import Header from "../header/Header";
import Container from "../ui/Container";
import { link } from "../ui/FormField";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import SignupVerificationModal, {
	type VerificationDelivery,
} from "./SignupVerificationModal";
import type { Mode } from "./useAuthModeTransition";

const localeRoute = getRouteApi("/{-$locale}");
type LoginError =
	"invalid" | "pending" | "suspended" | "validation" | "service";
type RegisterError = "validation" | "conflict" | "service";
type RegisterField =
	| "firstName"
	| "lastName"
	| "username"
	| "email"
	| "password"
	| "confirmPassword"
	| "role"
	| "terms";
type RegisterNotice = "created" | "sent" | "failed";

declare module "@tanstack/react-router" {
	interface HistoryState {
		registrationNotice?: RegisterNotice;
	}
}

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

function registerFieldFromBackend(
	field: string | undefined,
): RegisterField | null {
	if (
		field === "firstName" ||
		field === "lastName" ||
		field === "username" ||
		field === "email" ||
		field === "password" ||
		field === "confirmPassword" ||
		field === "role" ||
		field === "terms"
	)
		return field;
	if (field === "termsAccepted" || field === "termsVersion") return "terms";
	return null;
}

function registerFieldMessage(
	t: Translations<"auth">["auth"],
	field: RegisterField,
	duplicate: boolean,
): string {
	if (duplicate && field === "email") return t.emailExists;
	if (duplicate && field === "username") return t.usernameExists;
	if (field === "email") return t.emailError;
	if (field === "username") return t.usernameError;
	if (field === "firstName") return t.firstNameError;
	if (field === "lastName") return t.lastNameError;
	if (field === "password") return t.signupPasswordError;
	if (field === "confirmPassword") return t.confirmPasswordError;
	if (field === "role") return t.roleError;
	if (field === "terms") return t.termsError;
	return t.signup.validationError;
}

export default function AuthPage({
	mode,
	t: { auth: t },
}: {
	mode: Mode;
	t: Translations<"auth">;
}) {
	const { login, user, status, verified } = useAuth();
	const { locale } = localeRoute.useRouteContext();
	const bookmarkIntent = useLocation({
		select: (location) => location.state.bookmarkIntent,
	});
	const bookmark = resolveBookmarkIntent(bookmarkIntent, locale);
	const forumIntent = useLocation({
		select: (location) => location.state.forumIntent,
	});
	const redirect = useLocation({
		select: (location) =>
			sanitizeRedirect(new URLSearchParams(location.searchStr).get("redirect")),
	});
	const forum =
		!user && !bookmark ? resolveForumIntent(forumIntent, locale) : undefined;
	const navigate = useNavigate();
	const heading = useRouteHeadingFocus();

	const signup = mode === "signup";
	const copy = t[mode];
	const nextMode: Mode = signup ? "login" : "signup";
	const authChecking = !signup && (status === "loading" || !!user);
	const [loginPending, setLoginPending] = useState(false);
	const [loginError, setLoginError] = useState<LoginError | null>(null);
	const [registerPending, setRegisterPending] = useState(false);
	const [registerError, setRegisterError] = useState<RegisterError | null>(
		null,
	);
	const [registerFieldError, setRegisterFieldError] =
		useState<RegisterField | null>(null);
	const [registerConflictField, setRegisterConflictField] = useState<
		"email" | "username" | null
	>(null);
	const registrationNotice = useLocation({
		select: (location) => location.state.registrationNotice,
	});
	const [verificationModal, setVerificationModal] = useState<{
		email: string;
		delivery: VerificationDelivery;
	} | null>(null);

	useEffect(() => {
		if (!signup && verified && user) {
			if (bookmark) {
				void navigate({
					...bookmark.destination,
					state: { bookmarkIntent },
					replace: true,
				});
				return;
			}
			const destination =
				!bookmarkIntent && resolveForumIntent(forumIntent, locale);
			if (destination) {
				void navigate({
					...destination,
					state: forumIntent?.vote ? {} : { openComposer: destination.hash },
					replace: true,
				});
				return;
			}
			if (redirect) {
				void navigate({
					href: redirect,
					replace: true,
				});
				return;
			}
			void navigate({
				to: "/{-$locale}/dashboard",
				params: { locale: locale === "en" ? "en" : undefined },
				replace: true,
			});
		}
	}, [
		bookmark,
		bookmarkIntent,
		forumIntent,
		locale,
		navigate,
		redirect,
		signup,
		user,
		verified,
	]);

	// A switch remounts the page, so focus the incoming form's first field on
	// mount only when the previous page was the partner route.
	// Header links and history land on
	// the page heading instead, via the route focus hook above.
	useEffect(() => {
		if (!authChecking && takePendingFocus()) {
			document
				.getElementById(focusTargetId(mode))
				?.focus({ preventScroll: true });
		}
	}, [mode, authChecking]);

	function switchModes() {
		requestPendingFocus();
		void navigate({
			to: nextMode === "signup" ? "/{-$locale}/signup" : "/{-$locale}/login",
			params: (prev) => ({ ...prev }),
			search: redirect ? { redirect } : {},
			state: { bookmarkIntent, forumIntent },
			replace: !!(bookmark || forum || redirect),
		});
	}

	async function handleSubmit(input: LoginRequest) {
		setLoginError(null);
		setLoginPending(true);
		try {
			await login({ ...input, locale });
		} catch (error) {
			setLoginError(
				error instanceof ApiError && error.code === "account_pending"
					? "pending"
					: error instanceof ApiError && error.code === "account_suspended"
						? "suspended"
						: error instanceof ApiError &&
								(error.code === "validation_failed" || error.status === 400)
							? "validation"
							: error instanceof UnauthenticatedError &&
									error.code === "invalid_credentials"
								? "invalid"
								: "service",
			);
		} finally {
			setLoginPending(false);
		}
	}

	async function handleRegister(input: RegisterRequest): Promise<boolean> {
		setRegisterError(null);
		setRegisterFieldError(null);
		setRegisterConflictField(null);
		setRegisterPending(true);
		try {
			const result = await register(input);
			if (!result.verificationRequired) {
				void navigate({
					to: "/{-$locale}/login",
					params: { locale: locale === "en" ? "en" : undefined },
					search: redirect ? { redirect } : {},
					state: { registrationNotice: "created", forumIntent, bookmarkIntent },
				});
			} else {
				setVerificationModal({
					email: result.user.email,
					delivery: result.emailDelivery === "sent" ? "sent" : "failed",
				});
			}
			return true;
		} catch (error) {
			if (error instanceof ApiError) {
				const field =
					error.code === "email_already_registered"
						? "email"
						: error.code === "username_already_registered"
							? "username"
							: registerFieldFromBackend(error.field);
				setRegisterFieldError(field);
				if (
					(error.code === "email_already_registered" && field === "email") ||
					(error.code === "username_already_registered" && field === "username")
				)
					setRegisterConflictField(field);
				if (
					error.code === "email_already_registered" ||
					error.code === "username_already_registered"
				)
					setRegisterError(null);
				else if (error.status === 409) setRegisterError("conflict");
				else if (error.code === "validation_failed" || error.status === 400)
					setRegisterError("validation");
				else setRegisterError("service");
			} else setRegisterError("service");
			return false;
		} finally {
			setRegisterPending(false);
		}
	}

	if (authChecking)
		return (
			<BaseLayout>
				<Header />
				<main className="min-h-dvh pt-28 text-center text-muted">
					<p role="status">{t.login.authChecking}</p>
				</main>
			</BaseLayout>
		);

	return (
		<BaseLayout>
			<Header />
			<section
				aria-labelledby="auth-title"
				className="academic-pattern-page flex min-h-dvh flex-col justify-center pt-16 lg:px-5 lg:pt-18"
			>
				<Container
					data-layout={mode}
					className={`auth-layout grid items-center gap-5 py-7 lg:gap-12 lg:px-0 ${signup ? "lg:py-4" : "lg:py-10"}`}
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
						{status === "error" && !signup && (
							<p
								role="alert"
								className="mb-4 rounded-leaf bg-danger/10 px-4 py-3 font-semibold text-danger"
							>
								{t.login.authCheckError}
							</p>
						)}
						{bookmark && !signup && !user && (
							<p
								role="status"
								className="mb-4 rounded-leaf bg-alt px-4 py-3 font-bold text-text wrap-anywhere"
							>
								{formatMessage(t.login.saveBookmark, { name: bookmark.name })}
							</p>
						)}
						{signup ? (
							<RegisterForm
								className="auth-form"
								t={t}
								locale={locale}
								onSubmit={handleRegister}
								pending={registerPending}
								serverErrors={{
									...(registerFieldError
										? {
												[registerFieldError]: registerFieldMessage(
													t,
													registerFieldError,
													registerConflictField === registerFieldError,
												),
											}
										: {}),
									...(registerError
										? {
												form:
													registerError === "validation"
														? t.signup.validationError
														: registerError === "conflict"
															? t.signup.conflictError
															: t.signup.serviceError,
											}
										: {}),
								}}
							/>
						) : (
							<LoginForm
								className="auth-form"
								t={t}
								onSubmit={handleSubmit}
								pending={loginPending}
								error={
									loginError === "invalid"
										? t.login.invalidCredentials
										: loginError === "pending"
											? t.login.accountPending
											: loginError === "suspended"
												? t.login.accountSuspended
												: loginError === "validation"
													? t.login.validationError
													: loginError === "service"
														? t.login.serviceError
														: undefined
								}
							/>
						)}
						<p className="mt-5 border-t border-sage pt-3 text-center text-muted">
							{copy.switchPrompt}{" "}
							<Link
								className={link}
								to={signup ? "/{-$locale}/login" : "/{-$locale}/signup"}
								params={(prev) => ({ ...prev })}
								search={redirect ? { redirect } : {}}
								onClick={(event) => {
									event.preventDefault();
									switchModes();
								}}
							>
								{copy.switchLink}
							</Link>
						</p>
						{registrationNotice && !signup && (
							<p
								role="status"
								className="mt-4 rounded-leaf bg-alt px-4 py-3 font-semibold text-text"
							>
								{registrationNotice === "created"
									? t.login.accountCreated
									: registrationNotice === "failed"
										? t.login.registrationDeliveryFailed
										: t.login.registrationVerification}
							</p>
						)}
						{(loginError === "pending" ||
							registrationNotice === "sent" ||
							registrationNotice === "failed") && (
							<Link
								className={`${link} mt-3 inline-block`}
								to="/{-$locale}/signup/verification"
								params={{ locale: locale === "en" ? "en" : undefined }}
								search={redirect ? { redirect } : {}}
								state={{ forumIntent, bookmarkIntent }}
							>
								{t.login.verificationAction}
							</Link>
						)}
					</div>
				</Container>
				<p role="status" className="sr-only">
					{`${copy.title} ${copy.formTitle}`}
				</p>
			</section>
			<Footer />
			{signup && verificationModal && (
				<SignupVerificationModal
					email={verificationModal.email}
					delivery={verificationModal.delivery}
					copy={t.verification}
					onClose={() => setVerificationModal(null)}
					onGoToLogin={() => {
						const { delivery } = verificationModal;
						setVerificationModal(null);
						void navigate({
							to: "/{-$locale}/login",
							params: { locale: locale === "en" ? "en" : undefined },
							search: redirect ? { redirect } : {},
							state: {
								forumIntent,
								bookmarkIntent,
								registrationNotice: delivery,
							},
						});
					}}
				/>
			)}
		</BaseLayout>
	);
}
