import { type SubmitEvent, useRef, useState } from "react";
import type { Translations } from "../../lib/i18n";
import {
	authField,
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

type Copy = Translations["auth"];
type Role = "highSchool" | "university";
type RegisterField =
	| "role"
	| "fullName"
	| "email"
	| "password"
	| "confirmPassword"
	| "terms";
type RegisterErrors = Partial<Record<RegisterField, string>>;

/** Text inputs validate on blur; radios and checkboxes do not. */
const textFields: RegisterField[] = [
	"fullName",
	"email",
	"password",
	"confirmPassword",
];

type RegisterFormProps = {
	t: Copy;
	onSubmit: () => void;
	className?: string;
};

export default function RegisterForm({
	t,
	onSubmit,
	className = "",
}: RegisterFormProps) {
	const copy = t.signup;
	const form = useRef<HTMLFormElement>(null);
	const [role, setRole] = useState<Role | null>(null);
	const [fullName, setFullName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [terms, setTerms] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [attempted, setAttempted] = useState(false);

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
		if (!get("fullName")?.value.trim()) issues.fullName = t.nameError;
		const emailInput = get("email");
		if (!emailInput?.validity.valid) issues.email = t.emailError;
		const pwd = get("password")?.value ?? "";
		if (pwd.length < 8) issues.password = t.signupPasswordError;
		const confirm = get("confirmPassword")?.value ?? "";
		if (!confirm) issues.confirmPassword = t.confirmPasswordError;
		else if (confirm !== pwd)
			issues.confirmPassword = t.confirmPasswordMismatch;
		if (!get("terms")?.checked) issues.terms = t.termsError;
		return issues;
	}

	const v = useFieldValidation<RegisterField>(validate);
	const { errors } = v;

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

	function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const issues = validate();
		const first = Object.keys(issues)[0] as RegisterField | undefined;
		setAttempted(true);
		v.showAllErrors(issues);
		if (!first) {
			onSubmit();
			return;
		}
		const firstInput = event.currentTarget.querySelector<HTMLInputElement>(
			`[name="${first}"]`,
		);
		firstInput?.focus({ preventScroll: true });
		firstInput?.scrollIntoView({ block: "center", behavior: "smooth" });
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
					if (textFields.includes(name))
						v.validateOnBlur(name, fieldValue(name));
				}}
				className={`${className} mt-5 grid gap-5 in-[.dark]:scheme-dark`}
			>
				<RoleChoices
					role={role}
					onChange={setRole}
					t={t}
					error={errors.role}
					shaking={!!v.shaking.role}
					onAnimationEnd={() => v.stopShake("role")}
				/>
				<div>
					<h3 className="mb-3 font-bold">{t.details}</h3>
					<div className="grid gap-5 lg:grid-cols-2">
						<div>
							<label
								className="mb-1 block text-sm font-bold"
								htmlFor="register-fullName"
							>
								{t.fullName}
							</label>
							<input
								className={v.fieldClass("fullName", authField)}
								id="register-fullName"
								name="fullName"
								value={fullName}
								onChange={(event) => setFullName(event.target.value)}
								autoComplete="name"
								required
								aria-invalid={!!errors.fullName}
								aria-describedby={
									errors.fullName ? "fullName-error" : undefined
								}
								onAnimationEnd={() => v.stopShake("fullName")}
							/>
							<ErrorSlot id="fullName-error">{errors.fullName}</ErrorSlot>
						</div>
						<div>
							<label
								className="mb-1 block text-sm font-bold"
								htmlFor="register-email"
							>
								{t.email}
							</label>
							<input
								className={v.fieldClass("email", authField)}
								id="register-email"
								name="email"
								type="email"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								placeholder={t.emailPlaceholder}
								autoComplete="email"
								required
								aria-invalid={!!errors.email}
								aria-describedby={errors.email ? "email-error" : undefined}
								onAnimationEnd={() => v.stopShake("email")}
							/>
							<ErrorSlot id="email-error">{errors.email}</ErrorSlot>
						</div>
					</div>
				</div>
				<div className="grid gap-5 lg:grid-cols-2">
					<PasswordField
						id="register-password"
						name="password"
						className={authField}
						value={password}
						onChange={setPassword}
						show={showPassword}
						onToggleShow={() => setShowPassword((shown) => !shown)}
						label={t.password}
						showLabel={t.show}
						hideLabel={t.hide}
						autoComplete="new-password"
						hint={t.passwordHint}
						hintId="password-hint"
						error={errors.password}
						shaking={!!v.shaking.password}
						onAnimationEnd={() => v.stopShake("password")}
					/>
					<PasswordField
						id="register-confirmPassword"
						name="confirmPassword"
						className={authField}
						value={confirmPassword}
						onChange={setConfirmPassword}
						eye
						show={showPassword}
						onToggleShow={() => setShowPassword((shown) => !shown)}
						label={t.confirmPassword}
						showLabel={t.showConfirm}
						hideLabel={t.hideConfirm}
						autoComplete="new-password"
						error={errors.confirmPassword}
						shaking={!!v.shaking.confirmPassword}
						onAnimationEnd={() => v.stopShake("confirmPassword")}
					/>
				</div>
				<div>
					<label className="flex min-h-11 cursor-pointer items-center gap-3">
						<input
							type="checkbox"
							name="terms"
							checked={terms}
							onChange={(event) => setTerms(event.target.checked)}
							required
							className={`${checkbox}${
								errors.terms
									? ` border-2 border-danger outline-2 outline-offset-2 outline-danger${v.shaking.terms ? ` ${shakeClass}` : ""}`
									: ""
							}`}
							aria-invalid={!!errors.terms}
							aria-describedby={errors.terms ? "terms-error" : undefined}
							onAnimationEnd={() => v.stopShake("terms")}
						/>
						{t.terms}
					</label>
					<ErrorSlot id="terms-error">{errors.terms}</ErrorSlot>
				</div>
				<div>
					<p id="auth-preview" className="mb-3 text-sm text-muted">
						{t.preview}
					</p>
					<button
						className={submitButton}
						type="submit"
						aria-describedby="auth-preview"
					>
						{copy.action}
					</button>
				</div>
				<p role="status" className="text-sm font-semibold">
					{attempted && Object.keys(errors).length === 0 ? t.valid : null}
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
			<legend className="mb-3 font-bold">{t.role}</legend>
			<div className="grid gap-3 lg:grid-cols-2">
				{(["highSchool", "university"] as const).map((value) => (
					<label
						key={value}
						onAnimationEnd={onAnimationEnd}
						className={`flex cursor-pointer items-center gap-3 rounded-[8px_24px] px-4 py-3 ${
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
							{value === "highSchool" ? (
								<Icon name="user-v1" className="size-6"></Icon>
							) : (
								<Icon name="student-v1" className="size-6"></Icon>
							)}
						</span>
						<span className="grow">
							<strong className="block">{t[value]}</strong>
							<span className="block text-sm text-muted">
								{value === "highSchool" ? t.highSchoolHint : t.universityHint}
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
