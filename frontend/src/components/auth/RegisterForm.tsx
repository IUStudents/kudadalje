import { type SubmitEvent, useRef, useState } from "react";
import { type RegisterRequest, TERMS_VERSION } from "../../lib/api.ts";
import type { Locale, Translations } from "../../lib/locale.ts";
import {
	card,
	checkbox,
	ErrorSlot,
	formTitle,
	shakeClass,
	submitButton,
	useFieldValidation,
} from "../ui/FormField";
import { Icon } from "../ui/Icon.tsx";
import PasswordField from "./PasswordField";

type Copy = Translations<"auth">["auth"];
const roleIcons = {
	highSchool: "user-v1",
	helpingOut: "student-v1",
} as const;
export type RegisterRole = keyof typeof roleIcons;

type Role = RegisterRole;

export type RegisterFormValues = {
	firstName: string;
	lastName: string;
	username: string;
	email: string;
	password: string;
	role: RegisterRole;
};

export function toRegisterRequest(
	values: RegisterFormValues,
	locale: Locale,
): RegisterRequest {
	return {
		firstName: values.firstName.trim(),
		lastName: values.lastName.trim(),
		username: values.username.trim(),
		email: values.email.trim(),
		password: values.password,
		role: values.role === "highSchool" ? "user" : "student",
		locale,
		termsAccepted: true,
		termsVersion: TERMS_VERSION,
	};
}

const signupField = "h-11 px-3";
const details = [
	{ name: "firstName", autoComplete: "given-name" },
	{ name: "lastName", autoComplete: "family-name" },
	{ name: "username", autoComplete: "username" },
	{ name: "email", autoComplete: "email" },
] as const;
type TextField =
	(typeof details)[number]["name"] | "password" | "confirmPassword";
type RegisterField = TextField | "role" | "terms";
type ServerRegisterField = RegisterField | "form";
type RegisterErrors = Partial<Record<RegisterField, string>>;

type RegisterFormProps = {
	t: Copy;
	locale: Locale;
	onSubmit: (input: RegisterRequest) => Promise<boolean>;
	pending?: boolean;
	serverErrors?: Partial<Record<ServerRegisterField, string>>;
	className?: string;
};

export default function RegisterForm({
	t,
	locale,
	onSubmit,
	pending = false,
	serverErrors = {},
	className = "",
}: RegisterFormProps) {
	const copy = t.signup;
	const form = useRef<HTMLFormElement>(null);
	const [role, setRole] = useState<Role | null>(null);
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [terms, setTerms] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [attempted, setAttempted] = useState(false);
	const submitting = useRef(false);

	function validate(): RegisterErrors {
		const issues: RegisterErrors = {};
		const el = form.current;
		if (!el) return issues;
		const get = (name: string) =>
			el.elements.namedItem(name) as HTMLInputElement | null;
		// Validate against the live DOM so a change handler sees the value the
		// user just typed (React state would still hold the previous one).
		// `role` is a radio group, so `namedItem` returns a RadioNodeList whose
		// `.value` is the checked value (or "" when nothing is selected).
		const roleGroup = el.elements.namedItem("role") as RadioNodeList | null;
		if (!roleGroup?.value) issues.role = t.roleError;
		const firstName = get("firstName")?.value.trim() ?? "";
		const lastName = get("lastName")?.value.trim() ?? "";
		if (!firstName || firstName.length > 50)
			issues.firstName = t.firstNameError;
		if (!lastName || lastName.length > 50) issues.lastName = t.lastNameError;
		const username = get("username")?.value.trim() ?? "";
		if (!/^[A-Za-z0-9_]{3,16}$/.test(username))
			issues.username = t.usernameError;
		const emailInput = get("email");
		if (
			!emailInput?.value.trim() ||
			emailInput.value.trim().length > 254 ||
			!emailInput.validity.valid
		)
			issues.email = t.emailError;
		const pwd = get("password")?.value ?? "";
		if (
			pwd.length < 8 ||
			pwd.length > 128 ||
			!/[A-Z]/.test(pwd) ||
			!/[a-z]/.test(pwd) ||
			!/[0-9]/.test(pwd) ||
			!/[\p{P}\p{S}]/u.test(pwd)
		)
			issues.password = t.signupPasswordError;
		const confirm = get("confirmPassword")?.value ?? "";
		if (!confirm) issues.confirmPassword = t.confirmPasswordError;
		else if (confirm !== pwd)
			issues.confirmPassword = t.confirmPasswordMismatch;
		if (!get("terms")?.checked) issues.terms = t.termsError;
		return issues;
	}

	const v = useFieldValidation<RegisterField>(validate);
	const { errors } = v;
	const visibleErrors = { ...errors, ...serverErrors };

	/** Field name from any form control; used by the shared change/blur handlers. */
	function fieldName(event: { target: EventTarget }): RegisterField {
		return (event.target as unknown as HTMLInputElement).name as RegisterField;
	}

	/** Current value of a text field, read from the live DOM. */
	function fieldValue(name: RegisterField): string {
		const el = form.current?.elements.namedItem(
			name,
		) as HTMLInputElement | null;
		return el?.value ?? "";
	}

	async function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (pending || submitting.current) return;
		const issues = validate();
		const first = Object.keys(issues)[0] as RegisterField | undefined;
		setAttempted(true);
		v.showAllErrors(issues);
		if (!first) {
			const el = form.current;
			const roleGroup = el?.elements.namedItem("role") as RadioNodeList | null;
			if (!el || !roleGroup?.value) return;
			submitting.current = true;
			try {
				const success = await onSubmit(
					toRegisterRequest(
						{
							firstName: fieldValue("firstName"),
							lastName: fieldValue("lastName"),
							username: fieldValue("username"),
							email: fieldValue("email"),
							password: fieldValue("password"),
							role: roleGroup.value as RegisterRole,
						},
						locale,
					),
				);
				if (success) {
					setPassword("");
					setConfirmPassword("");
				}
			} finally {
				submitting.current = false;
			}
			return;
		}
		const firstInput = event.currentTarget.querySelector<HTMLInputElement>(
			`[name="${first}"]`,
		);
		firstInput?.focus({ preventScroll: true });
		firstInput?.scrollIntoView({ block: "center", behavior: "smooth" });
	}

	return (
		<div className={`${card} lg:py-5`}>
			<h2 id="auth-form-title" className={formTitle}>
				{copy.formTitle}
			</h2>
			<form
				ref={form}
				noValidate
				aria-labelledby="auth-form-title"
				onSubmit={submit}
				onChange={(event) => {
					const name = fieldName(event);
					setAttempted(false);
					// Editing the password re-checks the confirmation so a
					// mismatch clears the moment both values agree again.
					v.validateOnChange(
						name,
						name === "password" ? ["confirmPassword"] : [],
					);
				}}
				onBlur={(event) => {
					const name = fieldName(event);
					// Empty fields are only flagged on submit, not on blur.
					if (name !== "role" && name !== "terms")
						v.validateOnBlur(name, fieldValue(name));
				}}
				className={`${className} mt-3 grid gap-3 in-[.dark]:scheme-dark [&_[role=alert]:empty]:min-h-0 [&_[role=alert]:empty]:pt-0`}
			>
				<RoleChoices
					role={role}
					onChange={setRole}
					t={t}
					error={errors.role}
					shaking={!!v.shaking.role}
					onAnimationEnd={() => v.stopShake("role")}
				/>
				<div className="grid gap-x-4 gap-y-3 lg:grid-cols-2">
					{details.map(({ name, autoComplete }) => (
						<div key={name}>
							<label
								className="mb-1 block text-sm font-bold"
								htmlFor={`register-${name}`}
							>
								{t[name]}
							</label>
							<input
								disabled={pending}
								className={v.fieldClass(name, signupField)}
								id={`register-${name}`}
								name={name}
								type={name === "email" ? "email" : "text"}
								placeholder={name === "email" ? t.emailPlaceholder : undefined}
								autoComplete={autoComplete}
								autoCapitalize={name === "username" ? "none" : undefined}
								required
								aria-invalid={!!visibleErrors[name]}
								aria-describedby={
									visibleErrors[name] ? `${name}-error` : undefined
								}
								onAnimationEnd={() => v.stopShake(name)}
							/>
							<ErrorSlot id={`${name}-error`}>{visibleErrors[name]}</ErrorSlot>
						</div>
					))}
					<PasswordField
						id="register-password"
						name="password"
						className={signupField}
						value={password}
						onChange={setPassword}
						disabled={pending}
						show={showPassword}
						onToggleShow={() => setShowPassword((shown) => !shown)}
						label={t.password}
						showLabel={t.show}
						hideLabel={t.hide}
						autoComplete="new-password"
						hint={t.passwordHint}
						hintId="password-hint"
						error={visibleErrors.password}
						shaking={!!v.shaking.password}
						onAnimationEnd={() => v.stopShake("password")}
					/>
					<PasswordField
						id="register-confirmPassword"
						name="confirmPassword"
						className={signupField}
						value={confirmPassword}
						onChange={setConfirmPassword}
						disabled={pending}
						eye
						show={showPassword}
						onToggleShow={() => setShowPassword((shown) => !shown)}
						label={t.confirmPassword}
						showLabel={t.showConfirm}
						hideLabel={t.hideConfirm}
						autoComplete="new-password"
						error={visibleErrors.confirmPassword}
						shaking={!!v.shaking.confirmPassword}
						onAnimationEnd={() => v.stopShake("confirmPassword")}
					/>
				</div>
				<div>
					<label className="flex min-h-11 cursor-pointer items-center gap-3">
						<input
							disabled={pending}
							type="checkbox"
							name="terms"
							checked={terms}
							onChange={(event) => setTerms(event.target.checked)}
							required
							className={`${checkbox}${
								visibleErrors.terms
									? ` border-2 border-danger outline-2 outline-offset-2 outline-danger${v.shaking.terms ? ` ${shakeClass}` : ""}`
									: ""
							}`}
							aria-invalid={!!visibleErrors.terms}
							aria-describedby={visibleErrors.terms ? "terms-error" : undefined}
							onAnimationEnd={() => v.stopShake("terms")}
						/>
						{t.terms}
					</label>
					<ErrorSlot id="terms-error">{visibleErrors.terms}</ErrorSlot>
				</div>
				<div>
					<p id="auth-preview" className="mb-2 text-sm text-muted">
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
				{serverErrors.form && (
					<p role="alert" className="font-semibold text-danger">
						{serverErrors.form}
					</p>
				)}
				<p role="status" className="text-sm font-semibold empty:sr-only">
					{pending
						? copy.pending
						: attempted && Object.keys(errors).length === 0
							? t.valid
							: null}
				</p>
			</form>
		</div>
	);
}

function RoleChoices({
	role,
	onChange,
	t,
	error,
	shaking,
	onAnimationEnd,
}: {
	role: Role | null;
	onChange: (role: Role) => void;
	t: Copy;
	error?: string;
	shaking: boolean;
	onAnimationEnd: () => void;
}) {
	return (
		<fieldset aria-describedby={error ? "role-error" : undefined}>
			<legend className="mb-1 font-bold">{t.role}</legend>
			<div className="grid gap-3 lg:grid-cols-2">
				{(Object.keys(roleIcons) as Role[]).map((value) => (
					<label
						key={value}
						onAnimationEnd={onAnimationEnd}
						className={`flex cursor-pointer items-center gap-2 rounded-[8px_24px] px-3 py-2 ${
							error
								? `border-[1.5px] border-danger outline-2 outline-offset-2 outline-danger${shaking ? ` ${shakeClass}` : ""}`
								: "border-[1.5px] border-muted has-checked:border-text has-checked:bg-transparent focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-text"
						}`}
					>
						<span
							className={`grid size-11 shrink-0 place-items-center rounded-xl transition-colors ${
								role === value
									? "bg-accent text-text in-[.dark]:text-bg"
									: "bg-transparent text-text"
							}`}
						>
							<Icon name={roleIcons[value]} className="size-6" />
						</span>
						<span className="grow">
							<strong className="block">{t[value]}</strong>
							<span className="block text-sm text-muted">
								{t[`${value}Hint`]}
							</span>
						</span>
						<input
							className="size-5 shrink-0 accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
							type="radio"
							name="role"
							value={value}
							checked={role === value}
							onChange={() => onChange(value)}
							required
							aria-invalid={!!error}
							aria-describedby={error ? "role-error" : undefined}
						/>
					</label>
				))}
			</div>
			<ErrorSlot id="role-error">{error}</ErrorSlot>
		</fieldset>
	);
}
