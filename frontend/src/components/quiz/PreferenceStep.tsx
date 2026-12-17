import type { Translations } from "../../lib/locale.ts";
import type {
	InstitutionPreference,
	LanguagePreference,
	Preferences,
	Subject,
} from "../../lib/quiz/types.ts";
import { budgetSliderClass, choiceClass } from "./quizStyles.ts";

const INSTITUTION: readonly InstitutionPreference[] = [
	"public",
	"private",
	"any",
];
const LANGUAGE: readonly LanguagePreference[] = ["bs", "en", "any"];

type PreferenceStepProps = {
	t: Translations<"quiz">["quiz"]["preferences"];
	subjects: readonly Subject[];
	value: Preferences;
	onChange: (value: Preferences) => void;
};

type RadioGroupProps<T extends string> = {
	name: string;
	legend: string;
	options: readonly T[];
	labels: Record<T, string>;
	value: T;
	onChange: (value: T) => void;
};

function RadioGroup<T extends string>({
	name,
	legend,
	options,
	labels,
	value,
	onChange,
}: RadioGroupProps<T>) {
	return (
		<fieldset className="flex flex-col gap-2">
			<legend className="mb-2 font-sans font-bold text-text">{legend}</legend>
			<div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
				{options.map((option) => (
					<label
						key={option}
						className={`${choiceClass} justify-center text-center shadow-sm py-3 shadow-black/10`}
					>
						<input
							type="radio"
							name={name}
							value={option}
							checked={value === option}
							onChange={() => onChange(option)}
							className="size-5 accent-muted sr-only"
						/>
						{labels[option]}
					</label>
				))}
			</div>
		</fieldset>
	);
}

export default function PreferenceStep({
	t,
	subjects,
	value,
	onChange,
}: PreferenceStepProps) {
	function toggleSubject(subject: Subject) {
		const selected = value.subjects.includes(subject)
			? value.subjects.filter((item) => item !== subject)
			: [...value.subjects, subject];
		onChange({ ...value, subjects: selected });
	}

	const { min, max } = t.budget.options;
	const range = max - min;
	const percent =
		range > 0
			? Math.min(100, Math.max(0, ((value.budget - min) / range) * 100))
			: 0;
	// The thumb is 20px wide, so its centre moves from 10px to width - 10px.
	const thumbOffset = 10 - percent * 0.2;
	// Half of the `w-24` value bubble; clamping keeps its text inside the slider.
	const bubbleHalf = 48;

	return (
		<div className="flex flex-col gap-6">
			<fieldset
				aria-describedby="quiz-subjects-hint"
				className="flex flex-col gap-2"
			>
				<legend className="mb-2 font-sans font-bold text-text">
					{t.subjects.legend}{" "}
					<span className="text-xs text-text">({t.subjects.hint})</span>
				</legend>
				<div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:grid-cols-3">
					{subjects.map((subject) => (
						<label
							key={subject}
							className={`${choiceClass} justify-center text-center shadow-sm py-3 shadow-black/10`}
						>
							<input
								type="checkbox"
								name="subjects"
								value={subject}
								checked={value.subjects.includes(subject)}
								onChange={() => toggleSubject(subject)}
								className="size-5 accent-muted sr-only"
							/>
							{t.subjects.options[subject]}
						</label>
					))}
				</div>
			</fieldset>
			<RadioGroup
				name="institutionType"
				legend={t.institutionType.legend}
				options={INSTITUTION}
				labels={t.institutionType.options}
				value={value.institutionType}
				onChange={(institutionType) => onChange({ ...value, institutionType })}
			/>
			<RadioGroup
				name="language"
				legend={t.language.legend}
				options={LANGUAGE}
				labels={t.language.options}
				value={value.language}
				onChange={(language) => onChange({ ...value, language })}
			/>
			<fieldset className="flex flex-col">
				<legend className="mb-4 font-sans font-bold text-text">
					{t.budget.legend}
				</legend>
				<div className="relative mt-7">
					<output
						htmlFor="budget"
						className="pointer-events-none absolute -top-7 w-24 -translate-x-1/2 whitespace-nowrap py-1 text-center font-sans text-base font-bold text-text tabular-nums"
						style={{
							left: `clamp(${bubbleHalf}px, calc(${percent}% + ${thumbOffset}px), calc(100% - ${bubbleHalf}px))`,
						}}
					>
						{value.budget.toLocaleString()} KM
					</output>
					<input
						id="budget"
						type="range"
						name="budget"
						min={t.budget.options.min}
						max={t.budget.options.max}
						step={t.budget.options.step}
						value={value.budget}
						onChange={(event) =>
							onChange({ ...value, budget: Number(event.target.value) })
						}
						className={budgetSliderClass}
						aria-label={t.budget.legend}
						aria-valuetext={`${value.budget.toLocaleString()} KM`}
					/>
				</div>
			</fieldset>
		</div>
	);
}
