import { ErrorSlot, fieldClassName, focus } from "../ui/FormField";
import { Icon } from "../ui/Icon.tsx";

type PasswordFieldProps = {
	id: string;
	/** Form field name (semantic, e.g. `password`), distinct from the DOM id. */
	name: string;
	value: string;
	onChange: (value: string) => void;
	label: string;
	autoComplete: "current-password" | "new-password";
	error?: string;
	/** Whether the field is currently mid-shake (cleared via `onAnimationEnd`). */
	shaking?: boolean;
	onAnimationEnd?: () => void;
	/** Extra sizing classes (height/padding) for the input. */
	className?: string;
	disabled?: boolean;
	hint?: string;
	hintId?: string;
	/** Renders the show/hide toggle. Omit it for a plain password input. */
	eye?: boolean;
	/** Whether the value is currently visible (only used with `eye`). */
	show?: boolean;
	onToggleShow?: () => void;
	showLabel?: string;
	hideLabel?: string;
};

export default function PasswordField({
	id,
	name,
	value,
	onChange,
	label,
	autoComplete,
	error,
	shaking = false,
	onAnimationEnd,
	className = "",
	disabled = false,
	hint,
	hintId,
	eye = false,
	show = false,
	onToggleShow,
	showLabel,
	hideLabel,
}: PasswordFieldProps) {
	const describedBy =
		[hint && hintId, error && `${id}-error`].filter(Boolean).join(" ") ||
		undefined;

	return (
		<div>
			<label className="mb-1 block text-sm font-bold" htmlFor={id}>
				{label}
			</label>
			<div className="relative">
				<input
					disabled={disabled}
					className={fieldClassName(
						!!error,
						shaking,
						`${className}${eye ? " pr-14" : ""}`.trim(),
					)}
					type={show ? "text" : "password"}
					id={id}
					name={name}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					required
					autoComplete={autoComplete}
					aria-invalid={!!error}
					aria-describedby={describedBy}
					onAnimationEnd={onAnimationEnd}
				/>
				{eye && (
					<button
						type="button"
						className={`absolute top-1/2 right-1 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-xl text-text ${focus}`}
						onClick={onToggleShow}
						aria-label={show ? hideLabel : showLabel}
						aria-controls={id}
						disabled={disabled}
					>
						{show ? (
							<Icon name="eye-off" className="size-6"></Icon>
						) : (
							<Icon name="eye" className="size-6"></Icon>
						)}
					</button>
				)}
			</div>
			{hint && hintId && (
				<p id={hintId} className="mt-1 text-sm text-muted">
					{hint}
				</p>
			)}
			<ErrorSlot id={`${id}-error`}>{error}</ErrorSlot>
		</div>
	);
}
