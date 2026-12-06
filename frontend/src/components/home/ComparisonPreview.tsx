import type {
	CellTone,
	ComparisonColumn,
	ComparisonPreviewData,
	ComparisonRow,
} from "../../data/comparisonPreview";
import { getComparisonPreview } from "../../data/comparisonPreview";
import type { Locale } from "../../lib/i18n";
import Section from "../ui/Section";

type ComparisonPreviewProps = {
	locale?: Locale;
};

const toneClass: Record<CellTone | "highlight", string> = {
	alt: "bg-alt",
	sage: "bg-sage",
	bg: "bg-bg",
	highlight: "bg-alt",
};

function cellToneClass(row: ComparisonRow, index: number): string {
	return row.highlightIndex === index ? toneClass.highlight : toneClass.bg;
}

function Chip({ label }: { label: string }) {
	return (
		<span className="inline-flex items-center rounded-md bg-alt px-2.5 py-1 font-sans text-[12px] leading-normal font-bold text-text">
			{label}
		</span>
	);
}

function TitleBlock({ data }: { data: ComparisonPreviewData }) {
	return (
		<div className="flex flex-col gap-1">
			<h3
				className="font-display text-[20px] leading-tight font-semibold text-text lg:text-[24px]"
				style={{ fontVariationSettings: "'SOFT' 0, 'WONK' 1" }}
			>
				{data.title}
			</h3>
			<p className="font-sans text-[13px] leading-normal text-muted lg:text-[14px]">
				{data.subtitle}
			</p>
		</div>
	);
}

/** Mobile: two columns (first private vs public) + the highlighted row only. */
function CompactTable({ data }: { data: ComparisonPreviewData }) {
	// First private column vs public column — the compact mobile view.
	const columns = [data.columns[0], data.columns[2]].filter(
		(column): column is ComparisonColumn => Boolean(column),
	);
	const highlighted =
		data.rows.find((row) => row.highlightIndex === 1) ?? data.rows[0];
	// Pre-computed so JSX keys never fall back to the array index.
	const compactCells = highlighted
		? [0, 2].map((columnIndex) => ({
				key: `${highlighted.label}-${columnIndex}`,
				value: highlighted.values[columnIndex] ?? "",
				toneClass: cellToneClass(highlighted, columnIndex),
			}))
		: [];

	return (
		<div className="flex flex-col gap-2 lg:hidden">
			<div className="grid grid-cols-2 gap-2">
				{columns.map((column) => (
					<div
						key={`${column.tone}-${column.label}`}
						className={`flex h-8 items-center rounded-sm px-2 font-sans text-[14px] leading-normal text-text ${toneClass[column.tone]}`}
					>
						{column.label}
					</div>
				))}
			</div>
			{highlighted && (
				<div>
					<div className="grid grid-cols-2 gap-2">
						{compactCells.map((cell) => (
							<div
								key={cell.key}
								className={`flex min-h-10 items-center rounded-sm border-[1.5px] border-sage px-2.5 py-2 font-sans text-[12px] leading-snug text-text ${cell.toneClass}`}
							>
								{cell.value}
							</div>
						))}
					</div>
					<p className="mt-1 font-sans text-[12px] leading-normal font-bold text-muted">
						{highlighted.label}
					</p>
				</div>
			)}
		</div>
	);
}

/** Desktop: full three-column table with every metric row. */
function FullTable({ data }: { data: ComparisonPreviewData }) {
	const tableRows = data.rows.map((row) => ({
		label: row.label,
		cells: row.values.map((value, columnIndex) => ({
			key: `${row.label}-${columnIndex}`,
			value,
			toneClass: cellToneClass(row, columnIndex),
		})),
	}));

	return (
		<div className="hidden flex-col gap-4 lg:flex">
			<div className="grid grid-cols-3 gap-2">
				{data.columns.map((column) => (
					<div
						key={`${column.tone}-${column.label}`}
						className={`flex h-8 items-center rounded-sm px-2 font-sans text-[16px] leading-normal text-text ${toneClass[column.tone]}`}
					>
						{column.label}
					</div>
				))}
			</div>
			{tableRows.map((row) => (
				<div key={row.label}>
					<div className="grid grid-cols-3 gap-2">
						{row.cells.map((cell) => (
							<div
								key={cell.key}
								className={`flex min-h-10.25 items-center rounded-sm border-[1.5px] border-sage px-2.5 py-2 font-sans text-[14px] leading-snug text-text ${cell.toneClass}`}
							>
								{cell.value}
							</div>
						))}
					</div>
					<p className="mt-1 font-sans text-[12px] leading-normal font-bold text-muted">
						{row.label}
					</p>
				</div>
			))}
		</div>
	);
}

/**
 * Comparison preview — full 600px table from `lg`, compact two-column card
 * below it (spec Q3: simplified mobile version).
 */
export default function ComparisonPreview({
	locale = "en",
}: ComparisonPreviewProps) {
	const data = getComparisonPreview(locale);

	return (
		<Section
			aria-labelledby="comparison-heading"
			padding="xxl"
			bg="bg-bg"
			className="relative z-10 hidden md:block"
		>
			<h2 id="comparison-heading" className="sr-only">
				{data.heading}
			</h2>
			<div className="mx-auto flex w-full max-w-150 flex-col gap-4 rounded-[20px] border-[1.5px] border-sage bg-surface p-4 lg:p-6">
				<Chip label={data.chip} />
				<TitleBlock data={data} />
				<CompactTable data={data} />
				<FullTable data={data} />
				<p className="font-sans text-[12px] leading-normal text-muted">
					{data.footnote}
				</p>
			</div>
		</Section>
	);
}
