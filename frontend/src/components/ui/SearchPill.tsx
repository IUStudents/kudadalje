import { useNavigate } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import { programLink } from "../../data/navigation";
import type { CatalogSearchItem, CatalogSearchLocale } from "../../lib/api";
import SearchSuggestions, {
	type SearchSuggestionCopy,
} from "../search/SearchSuggestions";
import type { CatalogSearchState } from "../search/useCatalogSearch";
import { Icon } from "./Icon";
import IconButton from "./IconButton";

type SearchPillProps = {
	placeholder: string;
	label?: string;
	clearLabel: string;
	locale: CatalogSearchLocale;
	search: CatalogSearchState;
	copy: SearchSuggestionCopy;
	className?: string;
	/** A collapsible pill uses the header's search trigger as its leading icon. */
	expanded?: boolean;
	onDismiss?: () => void;
	onSelection?: () => void;
};

export default function SearchPill({
	placeholder,
	label = placeholder,
	clearLabel,
	locale,
	search,
	copy,
	className = "",
	expanded,
	onDismiss,
	onSelection,
}: SearchPillProps) {
	const input = useRef<HTMLInputElement>(null);
	const searchContainer = useRef<HTMLElement>(null);
	const navigate = useNavigate();
	const suggestionsId = useId();
	const optionIdPrefix = `${suggestionsId}-option`;
	const [activeIndex, setActiveIndex] = useState(-1);
	const [suggestionsVisible, setSuggestionsVisible] = useState(true);
	const {
		value,
		setValue,
		submitNow,
		items,
		isLoading,
		error,
		clear: clearSearch,
	} = search;
	const queryIsValid = value.trim().replace(/\s+/g, " ").length >= 3;
	const showSuggestions = queryIsValid && suggestionsVisible;
	const suggestionPosition =
		expanded === undefined
			? "[&>div]:top-auto [&>div]:bottom-full [&>div]:mt-0 [&>div]:mb-2"
			: "";
	const variant =
		expanded === undefined
			? "h-13 pl-4 focus-within:outline-offset-2"
			: "h-12 pl-12 focus-within:outline-offset-[-2px]";
	useEffect(() => {
		const dismissOutside = (event: MouseEvent) => {
			if (
				event.target instanceof Node &&
				searchContainer.current &&
				!searchContainer.current.contains(event.target)
			) {
				setSuggestionsVisible(false);
				setActiveIndex(-1);
			}
		};
		document.addEventListener("click", dismissOutside);
		return () => document.removeEventListener("click", dismissOutside);
	}, []);
	useEffect(() => {
		if (expanded) input.current?.focus({ preventScroll: true });
		setActiveIndex(-1);
	}, [expanded]);

	function clear() {
		clearSearch();
		input.current?.focus();
	}

	function select(item: CatalogSearchItem) {
		if (item.type === "university") {
			void navigate({
				to: "/{-$locale}/universities/$uni",
				params: {
					locale: locale === "en" ? "en" : undefined,
					uni: item.slug,
				},
			});
		} else {
			void navigate(
				programLink(locale, item.universitySlug, item.facultySlug, item.slug),
			);
		}
		clearSearch();
		setActiveIndex(-1);
		onSelection?.();
	}

	function moveActiveIndex(direction: 1 | -1) {
		if (!items.length) return;
		setActiveIndex((current) => {
			if (current < 0) return direction === 1 ? 0 : items.length - 1;
			return (current + direction + items.length) % items.length;
		});
	}
	return (
		<search
			ref={searchContainer}
			className={`relative ${suggestionPosition}`}
			inert={expanded === false}
		>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					const activeItem = activeIndex >= 0 ? items[activeIndex] : undefined;
					if (activeItem) select(activeItem);
					else submitNow();
				}}
				onKeyDown={(event) => {
					if (event.nativeEvent.isComposing) return;
					if (event.key === "ArrowDown" && showSuggestions) {
						event.preventDefault();
						moveActiveIndex(1);
						return;
					}
					if (event.key === "ArrowUp" && showSuggestions) {
						event.preventDefault();
						moveActiveIndex(-1);
						return;
					}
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
					onChange={(event) => {
						setSuggestionsVisible(true);
						setValue(event.currentTarget.value);
					}}
					onFocus={() => setSuggestionsVisible(true)}
					onClick={() => setSuggestionsVisible(true)}
					role="combobox"
					aria-autocomplete="list"
					aria-expanded={showSuggestions}
					aria-controls={showSuggestions ? suggestionsId : undefined}
					aria-activedescendant={
						activeIndex >= 0 ? `${optionIdPrefix}-${activeIndex}` : undefined
					}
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
			{showSuggestions && (
				<SearchSuggestions
					id={suggestionsId}
					optionIdPrefix={optionIdPrefix}
					items={items}
					activeIndex={activeIndex}
					isLoading={isLoading}
					error={error}
					copy={copy}
					onSelect={select}
					onActiveIndexChange={setActiveIndex}
				/>
			)}
		</search>
	);
}
