import { Link } from "@tanstack/react-router";
import { type Ref, useId, useRef } from "react";
import {
	type ComparisonCopy,
	changeSelection,
	type Offering,
	type ProgramSelection,
	selectionOptions,
} from "../../data/comparison";
import { programLink } from "../../data/navigation";
import type { ProgramParams } from "../../data/programs";
import type { Locale } from "../../lib/locale";

export type SelectorState = {
	selection: ProgramSelection;
	// Reserve this offering on the opposite side until the edit is committed or cancelled.
	original?: ProgramParams;
};
type Option = { value: string; label: string; disabled?: boolean };

function Picker({
	label,
	placeholder,
	empty,
	value,
	options,
	onChange,
	ref,
}: {
	label: string;
	placeholder: string;
	empty: string;
	value?: string;
	options?: Option[];
	onChange: (value: string, label: string) => void;
	ref?: Ref<HTMLSelectElement>;
}) {
	const id = useId();
	const unavailable = options && !options.some((option) => !option.disabled);
	const prompt = unavailable ? empty : placeholder;
	const selected = options?.find((option) => option.value === value);
	return (
		<div>
			<label htmlFor={id} className="block text-sm font-bold text-muted">
				{label}
			</label>
			<div
				className={`relative mt-1.5 flex min-h-12 items-center rounded-leaf border-[1.5px] border-sage px-3 py-2 pr-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 lg:min-h-13 ${!options || unavailable ? "bg-forum-bg text-muted" : "bg-bg text-text"}`}
			>
				{/* A wrapping visible label keeps long options readable with the native picker. */}
				<span
					aria-hidden="true"
					className={selected ? "font-medium" : "text-muted"}
				>
					{selected?.label ?? prompt}
				</span>
				<span
					aria-hidden="true"
					className="absolute right-4 mb-1 size-2.5 rotate-45 border-r-2 border-b-2"
				/>
				<select
					ref={ref}
					id={id}
					value={value ?? ""}
					disabled={!options || unavailable}
					onChange={(e) =>
						onChange(e.target.value, e.target.selectedOptions[0]?.label ?? "")
					}
					className="absolute inset-0 h-full w-full min-w-0 cursor-pointer scroll-mt-24 bg-bg text-text opacity-0 disabled:cursor-default"
				>
					<option disabled value="" className="bg-bg text-muted">
						{prompt}
					</option>
					{options?.map((option) => (
						<option
							key={option.value}
							value={option.value}
							disabled={option.disabled}
							className="bg-bg text-text disabled:text-muted"
						>
							{option.label}
						</option>
					))}
				</select>
			</div>
		</div>
	);
}

const action =
	"inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-leaf font-bold text-muted hover:underline focus-visible:outline-2 focus-visible:outline-offset-2";

export default function ProgramSelector({
	title,
	locale,
	copy,
	state,
	setState,
	offering,
	excluded,
	desktop,
	announce,
}: {
	title: string;
	locale: Locale;
	copy: ComparisonCopy["compare"];
	state: SelectorState;
	setState: (next: SelectorState) => void;
	offering?: Offering;
	excluded: ProgramSelection;
	desktop: boolean;
	announce: (message: string) => void;
}) {
	const { selection, original } = state;
	const { uni, faculty, program } = selection;
	const options = selectionOptions(selection, excluded, locale);
	const university = useRef<HTMLSelectElement>(null);
	const change = useRef<HTMLButtonElement>(null);
	const collapsed = !desktop && offering && !original;
	function update(field: keyof ProgramParams, value: string, label: string) {
		const next = changeSelection(selection, field, value);
		setState({
			selection: next,
			original: field === "program" ? undefined : original,
		});
		announce(`${title} · ${label}.`);
		if (!desktop && field === "program")
			requestAnimationFrame(() => change.current?.focus());
	}
	return (
		<fieldset className="min-w-0 rounded-campus border-[1.5px] border-sage bg-surface p-4 lg:p-6">
			<legend className="float-left mb-4 w-full font-display text-[27px] font-semibold leading-[1.17] lg:text-[34px]">
				{title}
			</legend>
			{collapsed ? (
				<div className="clear-both">
					<p className="text-lg font-bold">{offering.data.name}</p>
					<p className="text-muted">
						{offering.data.abbreviation} · {offering.data.tabLabel}
					</p>
				</div>
			) : (
				<div className="clear-both grid gap-4">
					<Picker
						ref={university}
						label={copy.university}
						placeholder={copy.selectUniversity}
						empty={copy.empty}
						options={options.uni}
						value={uni}
						onChange={(v, l) => update("uni", v, l)}
					/>
					<Picker
						label={copy.faculty}
						placeholder={copy.selectFaculty}
						empty={copy.empty}
						options={options.faculty}
						value={faculty}
						onChange={(v, l) => update("faculty", v, l)}
					/>
					<Picker
						label={copy.program}
						placeholder={copy.selectProgram}
						empty={copy.empty}
						options={options.program}
						value={program}
						onChange={(v, l) => update("program", v, l)}
					/>
				</div>
			)}
			{uni && (
				<div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 text-[15px] lg:mt-5 lg:text-base">
					{offering && (
						<Link
							{...programLink(
								locale,
								offering.params.uni,
								offering.params.faculty,
								offering.params.program,
							)}
							target="_blank"
							rel="noopener noreferrer"
							className={`${action} gap-1 underline underline-offset-4`}
						>
							{copy.view}
							<span aria-hidden="true">↗</span>
							<span className="sr-only">
								{" "}
								· {offering.data.name} · {offering.data.abbreviation} ·{" "}
								{copy.newTab}
							</span>
						</Link>
					)}
					{collapsed && (
						<button
							type="button"
							ref={change}
							className={`${action} scroll-mt-24`}
							onClick={() => {
								setState({ selection, original: offering.params });
								requestAnimationFrame(() => university.current?.focus());
							}}
						>
							{copy.change}
							<span className="sr-only"> · {title}</span>
						</button>
					)}
					{original && (
						<button
							type="button"
							className={action}
							onClick={() => {
								setState({ selection: original });
								announce(`${title} · ${copy.restored}`);
								requestAnimationFrame(() =>
									(desktop ? university.current : change.current)?.focus(),
								);
							}}
						>
							{copy.cancel}
							<span className="sr-only"> · {title}</span>
						</button>
					)}
					<button
						type="button"
						className={`${action} lg:ml-auto`}
						onClick={() => {
							setState({ selection: {} });
							announce(`${title} · ${copy.cleared}`);
							requestAnimationFrame(() => university.current?.focus());
						}}
					>
						{copy.clear}
						<span className="sr-only"> · {title}</span>
					</button>
				</div>
			)}
		</fieldset>
	);
}
