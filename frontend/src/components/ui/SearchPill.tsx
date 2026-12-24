import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import IconButton from "./IconButton";

type SearchPillProps = {
	placeholder: string;
	label?: string;
	clearLabel: string;
	className?: string;
	/** A collapsible pill uses the header's search trigger as its leading icon. */
	expanded?: boolean;
	onDismiss?: () => void;
};

export default function SearchPill({
	placeholder,
	label = placeholder,
	clearLabel,
	className = "",
	expanded,
	onDismiss,
}: SearchPillProps) {
	const [value, setValue] = useState("");
	const input = useRef<HTMLInputElement>(null);
	const variant =
		expanded === undefined
			? "h-13 pl-4 focus-within:outline-offset-2"
			: "h-12 pl-12 focus-within:outline-offset-[-2px]";
	useEffect(() => {
		if (expanded) input.current?.focus({ preventScroll: true });
		else if (expanded === false) setValue("");
	}, [expanded]);

	function clear() {
		setValue("");
		input.current?.focus();
	}
	return (
		<search inert={expanded === false}>
			<form
				onSubmit={(event) => event.preventDefault()}
				onKeyDown={(event) => {
					if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
					if (!value && !onDismiss) return;
					event.preventDefault();
					if (value) clear();
					else onDismiss?.();
				}}
				className={`flex w-full items-center gap-2 rounded-leaf border-[1.5px] border-muted bg-surface ${variant} pr-1 shadow-[inset_0_4px_8px_rgba(0,0,0,0.20)] focus-within:outline-2 focus-within:outline-text ${className}`}
			>
				{expanded === undefined && (
					<Icon name="search" className="size-6 shrink-0 text-muted" />
				)}
				<input
					ref={input}
					type="search"
					value={value}
					onChange={(event) => setValue(event.currentTarget.value)}
					placeholder={placeholder}
					aria-label={label}
					className="min-w-0 flex-1 [&::-webkit-search-cancel-button]:appearance-none bg-transparent font-sans text-3.75 text-muted outline-none placeholder:text-muted"
				/>
				{value && (
					<IconButton
						aria-label={clearLabel}
						onClick={clear}
						className="group cursor-pointer hover:bg-alt active:bg-alt motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-offset-[-2px]"
					>
						<Icon
							name="close"
							className="size-6 text-muted group-hover:text-text group-active:text-text"
						/>
					</IconButton>
				)}
			</form>
		</search>
	);
}
