import { useRef } from "react";
import {
	type ComparisonCategory,
	type ComparisonCopy,
	type ComparisonRow,
	comparisonRows,
} from "../../data/comparison";
import type { ProgramDetailData } from "../../data/programs";
import type { Locale } from "../../lib/locale";
import ProgramLists from "../programs/ProgramLists";

const categories = ["overview", "study", "prosAndCons"] as const;
const card =
	"overflow-hidden rounded-campus border-[1.5px] border-sage bg-surface";
type TabsProps = {
	category: ComparisonCategory;
	setCategory: (category: ComparisonCategory) => void;
	copy: ComparisonCopy["compare"];
};
function ComparisonTabs({ category, setCategory, copy }: TabsProps) {
	const tabs = useRef<HTMLDivElement>(null);
	return (
		<div
			ref={tabs}
			role="tablist"
			aria-label={copy.categories}
			className="grid grid-cols-[1fr_1fr_1.35fr] gap-1.5"
		>
			{categories.map((key, index) => (
				<button
					key={key}
					type="button"
					role="tab"
					id={`tab-${key}`}
					aria-controls={`panel-${key}`}
					aria-selected={category === key}
					tabIndex={category === key ? 0 : -1}
					onClick={() => setCategory(key)}
					onKeyDown={(event) => {
						let next = index;
						switch (event.key) {
							case "ArrowRight":
								next = (index + 1) % categories.length;
								break;
							case "ArrowLeft":
								next = (index + categories.length - 1) % categories.length;
								break;
							case "Home":
								next = 0;
								break;
							case "End":
								next = categories.length - 1;
								break;
							default:
								return;
						}
						event.preventDefault();
						const target = categories[next];
						if (target) {
							setCategory(target);
							tabs.current?.querySelectorAll("button")[next]?.focus();
						}
					}}
					className="min-h-11 cursor-pointer scroll-mt-24 rounded-leaf border-[1.5px] border-sage bg-surface px-1 py-1.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 aria-selected:border-btn-primary-border aria-selected:bg-btn-primary-bg aria-selected:text-btn-primary-text"
				>
					{copy[key]}
				</button>
			))}
		</div>
	);
}

function FactLabel({
	row,
	copy,
}: {
	row: ComparisonRow;
	copy: ComparisonCopy["compare"];
}) {
	return (
		<>
			{row.label}
			{row.different && (
				<span className="mt-1 block text-sm font-bold text-muted">
					<span aria-hidden="true">≠ </span>
					{copy.different}
				</span>
			)}
		</>
	);
}

type Pair = [ProgramDetailData, ProgramDetailData];
function Facts({
	rows,
	programs,
	desktop,
	copy,
	title,
}: {
	rows: ComparisonRow[];
	programs: Pair;
	desktop: boolean;
	copy: ComparisonCopy["compare"];
	title: string;
}) {
	const names = programs.map(
		(program, i) => `${i + 1} · ${program.abbreviation}`,
	);
	if (!desktop)
		return (
			<div className="grid gap-3">
				{rows.map((row) => (
					<div key={row.key} className={card}>
						<div className={`p-4 ${row.different ? "bg-alt/60" : ""}`}>
							<h3 className="font-bold">
								<FactLabel row={row} copy={copy} />
							</h3>
							<dl className="mt-3 grid gap-3">
								{row.values.map((value, i) => (
									<div key={names[i]}>
										<dt className="text-sm font-bold text-muted">{names[i]}</dt>
										<dd>{value}</dd>
									</div>
								))}
							</dl>
						</div>
					</div>
				))}
			</div>
		);
	return (
		<div className={card}>
			<table
				aria-label={title}
				className="w-full table-fixed text-left text-[17px]"
			>
				<thead className="bg-forum-bg text-muted">
					<tr>
						<td className="w-1/4" />
						{programs.map((program, i) => (
							<th
								key={program.bookmarkKey}
								scope="col"
								className="border-l border-sage px-6 py-4"
							>
								{names[i]} · {program.name}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row) => (
						<tr
							key={row.key}
							className={`border-t border-sage ${row.different ? "bg-alt/60" : ""}`}
						>
							<th scope="row" className="px-6 py-4">
								<FactLabel row={row} copy={copy} />
							</th>
							{row.values.map((value, i) => (
								<td key={names[i]} className="border-l border-sage px-6 py-4">
									{value}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export default function ComparisonResults({
	programs,
	locale,
	t,
	desktop,
	category,
	setCategory,
}: Omit<TabsProps, "copy"> & {
	programs: Pair;
	locale: Locale;
	t: ComparisonCopy;
	desktop: boolean;
}) {
	const rows = comparisonRows(programs[0], programs[1], locale, t);
	return (
		<div className="mt-8 grid gap-6 lg:mt-14 lg:gap-12">
			{!desktop && (
				<ComparisonTabs
					category={category}
					setCategory={setCategory}
					copy={t.compare}
				/>
			)}
			{categories.map((key) => {
				const title =
					key === "overview" ? t.compare.overview : t.programDetail[key];
				return (
					<section
						key={key}
						id={`panel-${key}`}
						role={desktop ? undefined : "tabpanel"}
						aria-labelledby={desktop ? undefined : `tab-${key}`}
						tabIndex={desktop ? undefined : 0}
						hidden={!desktop && category !== key}
						className="scroll-mt-24 rounded-campus focus-visible:outline-2 focus-visible:outline-offset-2"
					>
						<h2 className="mb-4 font-display text-[27px] font-semibold leading-[1.17] lg:mb-6 lg:text-[34px]">
							{title}
						</h2>
						{key === "prosAndCons" ? (
							<div className="grid gap-3 lg:grid-cols-2 lg:gap-6">
								{programs.map((program, i) => (
									<div
										key={program.bookmarkKey}
										className={`${card} grid content-start gap-5 p-4 lg:p-6`}
									>
										<h3 className="font-bold">
											{i + 1} · {program.abbreviation} · {program.name}
										</h3>
										<ProgramLists
											details={program.details}
											copy={t.programDetail}
											grouped
										/>
									</div>
								))}
							</div>
						) : (
							<Facts
								programs={programs}
								rows={rows[key]}
								desktop={desktop}
								title={title}
								copy={t.compare}
							/>
						)}
					</section>
				);
			})}
		</div>
	);
}
