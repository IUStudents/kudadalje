import { useRef, useState } from "react";
import { Icon } from "./Icon";
import IconButton from "./IconButton";

type SearchPillProps = {
	placeholder: string;
	clearLabel: string;
	className?: string;
};

export default function SearchPill({
	placeholder,
	clearLabel,
	className = "",
}: SearchPillProps) {
	const [value, setValue] = useState("");
	const input = useRef<HTMLInputElement>(null);
	function clear() {
		setValue("");
		input.current?.focus();
	}
	return (
		<search>
			<form
				onSubmit={(event) => event.preventDefault()}
				className={`flex h-13 w-full items-center gap-2 rounded-leaf border-[1.5px] border-muted bg-surface pl-4 pr-1 shadow-[inset_0_4px_8px_rgba(0,0,0,0.20)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-text ${className}`}
			>
				<Icon name="search" className="size-6 shrink-0 text-muted" />
				<input
					ref={input}
					type="search"
					value={value}
					onChange={(event) => setValue(event.currentTarget.value)}
					onKeyDown={(event) => {
						if (
							event.key === "Escape" &&
							value &&
							!event.nativeEvent.isComposing
						) {
							event.preventDefault();
							clear();
						}
					}}
					placeholder={placeholder}
					aria-label={placeholder}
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
