import type { ComponentPropsWithRef, ReactNode } from "react";

type IconButtonProps = Pick<
	ComponentPropsWithRef<"button">,
	"aria-haspopup" | "aria-controls" | "aria-expanded" | "disabled" | "ref"
> & {
	"aria-label": string;
	"aria-pressed"?: boolean;
	onClick?: () => void;
	variant?: "plain" | "alt";
	type?: "button" | "submit" | "reset";
	children: ReactNode;
	className?: string;
};

export default function IconButton({
	"aria-label": ariaLabel,
	"aria-pressed": ariaPressed,
	onClick,
	variant = "plain",
	type = "button",
	children,
	className = "",
	...buttonProps
}: IconButtonProps) {
	const variantClass =
		variant === "alt"
			? "bg-alt text-icon-btn-icon hover:brightness-95"
			: "bg-transparent text-icon hover:brightness-95";

	return (
		<button
			{...buttonProps}
			type={type}
			aria-label={ariaLabel}
			aria-pressed={ariaPressed}
			onClick={onClick}
			className={`flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl cursor-pointer transition-[filter,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text disabled:opacity-50 ${variantClass} ${className}`}
		>
			{children}
		</button>
	);
}
