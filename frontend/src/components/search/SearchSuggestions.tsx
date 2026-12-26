import type { CatalogSearchItem } from "../../lib/api";

export type SearchSuggestionCopy = {
	universityResults: string;
	programResults: string;
	loading: string;
	noResults: string;
	error: string;
};

type SearchSuggestionsProps = {
	id: string;
	optionIdPrefix: string;
	items: CatalogSearchItem[];
	activeIndex: number;
	isLoading: boolean;
	error: unknown;
	copy: SearchSuggestionCopy;
	placement?: "above" | "below";
	maxHeight?: number;
	onSelect: (item: CatalogSearchItem) => void;
	onActiveIndexChange: (index: number) => void;
};

export default function SearchSuggestions({
	id,
	optionIdPrefix,
	items,
	activeIndex,
	isLoading,
	error,
	copy,
	placement = "below",
	maxHeight,
	onSelect,
	onActiveIndexChange,
}: SearchSuggestionsProps) {
	const universities = items.filter((item) => item.type === "university");
	const programs = items.filter((item) => item.type === "program");
	const hasResults = items.length > 0;
	const positionClass =
		placement === "above"
			? "bottom-full mb-2 max-h-56"
			: "top-full mt-2 max-h-[min(20rem,calc(100dvh-6rem))]";

	return (
		<div
			id={id}
			role="listbox"
			style={
				maxHeight !== undefined ? { maxHeight: `${maxHeight}px` } : undefined
			}
			className={`absolute inset-x-0 z-30 overflow-y-auto overscroll-contain rounded-campus border-[1.5px] border-sage bg-surface p-2 text-text shadow-lg ${positionClass}`}
		>
			{isLoading && (
				<p role="status" className="px-3 py-2 text-sm text-muted">
					{copy.loading}
				</p>
			)}
			{Boolean(error) && (
				<p role="status" className="px-3 py-2 text-sm text-danger">
					{copy.error}
				</p>
			)}
			{!isLoading && !error && !hasResults && (
				<p role="status" className="px-3 py-2 text-sm text-muted">
					{copy.noResults}
				</p>
			)}
			{universities.length > 0 && (
				<SuggestionGroup
					label={copy.universityResults}
					items={universities}
					optionIdPrefix={optionIdPrefix}
					startIndex={0}
					activeIndex={activeIndex}
					onSelect={onSelect}
					onActiveIndexChange={onActiveIndexChange}
				/>
			)}
			{programs.length > 0 && (
				<SuggestionGroup
					label={copy.programResults}
					items={programs}
					optionIdPrefix={optionIdPrefix}
					startIndex={universities.length}
					activeIndex={activeIndex}
					onSelect={onSelect}
					onActiveIndexChange={onActiveIndexChange}
				/>
			)}
		</div>
	);
}

function SuggestionGroup({
	label,
	items,
	optionIdPrefix,
	startIndex,
	activeIndex,
	onSelect,
	onActiveIndexChange,
}: {
	label: string;
	items: CatalogSearchItem[];
	optionIdPrefix: string;
	startIndex: number;
	activeIndex: number;
	onSelect: (item: CatalogSearchItem) => void;
	onActiveIndexChange: (index: number) => void;
}) {
	return (
		<fieldset className="py-1">
			<legend className="px-3 py-1 text-xs font-semibold text-muted">
				{label}
			</legend>
			{items.map((item, offset) => {
				const index = startIndex + offset;
				return (
					<button
						key={`${item.type}-${item.id}`}
						id={`${optionIdPrefix}-${index}`}
						type="button"
						role="option"
						aria-selected={activeIndex === index}
						onMouseEnter={() => onActiveIndexChange(index)}
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => onSelect(item)}
						className="flex min-h-11 w-full cursor-pointer flex-col items-start justify-center rounded-leaf px-3 py-2 text-left text-sm text-text hover:bg-alt focus-visible:outline-2 focus-visible:outline-text aria-selected:bg-alt"
					>
						<span>{item.name}</span>
						{item.type === "program" && (
							<span className="text-xs text-muted">{item.universityName}</span>
						)}
					</button>
				);
			})}
		</fieldset>
	);
}
