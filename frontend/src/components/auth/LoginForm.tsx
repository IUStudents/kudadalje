import { type SubmitEvent, useRef, useState } from "react";
import type { LoginRequest } from "../../lib/api.ts";
import type { Translations } from "../../lib/locale.ts";
import {
	authField,
	card,
	checkbox,
	ErrorSlot,
	formTitle,
	link,
	submitButton,
	useFieldValidation,
} from "../ui/FormField";
import PasswordField from "./PasswordField";

type Copy = Translations<"auth">["auth"];
type LoginField = "email" | "password";
type LoginErrors = Partial<Record<LoginField, string>>;

/** Only the text inputs validate on blur; the remember checkbox does not. */
const textFields: LoginField[] = ["email", "password"];

type LoginFormProps = {
	t: Copy;
	onSubmit: (input: LoginRequest) => Promise<void>;
	pending?: boolean;
	error?: string;
	className?: string;
};

export default function LoginForm({
	t,
	onSubmit,
	pending = false,
	error,
	className = "",
}: LoginFormProps) {
	const copy = t.login;
	const form = useRef<HTMLFormElement>(null);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [remember, setRemember] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [showRecovery, setShowRecovery] = useState(false);
	const [attempted, setAttempted] = useState(false);

	function validate(): LoginErrors {
		const issues: LoginErrors = {};
		const el = form.current;
		if (!el) return issues;
		// Read the live DOM so the change handler sees the value just typed.
		const emailInput = el.elements.namedItem(
			"email",
		) as HTMLInputElement | null;
		const passwordInput = el.elements.namedItem(
			"password",
		) as HTMLInputElement | null;
		if (
			!emailInput?.value.trim() ||
			emailInput.value.trim().length > 254 ||
			!emailInput.validity.valid
		)
			issues.email = t.emailError;
		if (
			!passwordInput?.value ||
			passwordInput.value.length < 8 ||
			passwordInput.value.length > 128
		)
			issues.password = t.passwordError;
		return issues;
	}

	const v = useFieldValidation<LoginField>(validate);
	const { errors } = v;

	function fieldName(event: { target: EventTarget }): LoginField {
		return (event.target as unknown as HTMLInputElement).name as LoginField;
	}

	/** Current value of a text field, read from the live DOM. */
	function fieldValue(name: LoginField): string {
		const el = form.current?.elements.namedItem(
			name,
		) as HTMLInputElement | null;
		return el?.value ?? "";
	}

	function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const issues = validate();
		const first = Object.keys(issues)[0] as LoginField | undefined;
		setAttempted(true);
		v.showAllErrors(issues);
		if (first) {
			event.currentTarget
				.querySelector<HTMLInputElement>(`[name="${first}"]`)
				?.focus();
			return;
		}
		void onSubmit({
			identifier: email.trim(),
			password,
			rememberMe: remember,
		});
	}

	return (
		<div className={card}>
			<h2 id="auth-form-title" className={formTitle}>
				{copy.formTitle}
			</h2>
			<p className="mt-1 text-muted">{copy.subtitle}</p>
			<form
				ref={form}
				noValidate
				aria-labelledby="auth-form-title"
				onSubmit={submit}
				onChange={(event) => {
					setAttempted(false);
					v.validateOnChange(fieldName(event));
				}}
				onBlur={(event) => {
					const name = fieldName(event);
					// Empty fields are only flagged on submit, not on blur.
					if (textFields.includes(name))
						v.validateOnBlur(name, fieldValue(name));
				}}
				className={`${className} mt-5 grid gap-5 in-[.dark]:scheme-dark`}
			>
				<div>
					<label className="mb-1 block text-sm font-bold" htmlFor="login-email">
						{t.email}
					</label>
					<input
						className={v.fieldClass("email", authField)}
						id="login-email"
						name="email"
						type="email"
						value={email}
						disabled={pending}
						onChange={(event) => setEmail(event.target.value)}
						placeholder={t.emailPlaceholder}
						autoComplete="email"
						required
						aria-invalid={!!errors.email}
						aria-describedby={errors.email ? "login-email-error" : undefined}
						onAnimationEnd={() => v.stopShake("email")}
					/>
					<ErrorSlot id="login-email-error">{errors.email}</ErrorSlot>
				</div>
				<PasswordField
					id="login-password"
					name="password"
					className={authField}
					value={password}
					onChange={setPassword}
					disabled={pending}
					eye
					show={showPassword}
					onToggleShow={() => setShowPassword(!showPassword)}
					label={t.password}
					showLabel={t.show}
					hideLabel={t.hide}
					autoComplete="current-password"
					error={errors.password}
					shaking={!!v.shaking.password}
					onAnimationEnd={() => v.stopShake("password")}
				/>
				<div>
					<div className="flex flex-wrap items-center justify-between gap-x-3">
						<label className="flex min-h-11 cursor-pointer items-center gap-3">
							<input
								type="checkbox"
								name="remember"
								disabled={pending}
								checked={remember}
								onChange={(event) => setRemember(event.target.checked)}
								className={checkbox}
							/>
							{t.remember}
						</label>
						<button
							type="button"
							className={`${link} cursor-pointer`}
							aria-expanded={showRecovery}
							aria-controls="recovery"
							onClick={() => setShowRecovery(!showRecovery)}
						>
							{t.forgot}
						</button>
					</div>
					<p
						id="recovery"
						hidden={!showRecovery}
						className="text-sm text-muted"
					>
						{t.recovery}
					</p>
				</div>
				<div>
					<p id="auth-preview" className="mb-3 text-sm text-muted">
						{t.preview}
					</p>
					<button
						className={submitButton}
						type="submit"
						disabled={pending}
						aria-describedby="auth-preview"
					>
						{pending ? copy.pending : copy.action}
					</button>
				</div>
				{error && (
					<p
						role="alert"
						className="rounded-leaf bg-danger/10 px-3 py-2 text-sm font-semibold text-danger"
					>
						{error}
					</p>
				)}
				<p role="status" className="text-sm font-semibold">
					{attempted && Object.keys(errors).length === 0
						? t.login.pending
						: null}
				</p>
			</form>
		</div>
	);
}
