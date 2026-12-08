import type { Translations } from "../../lib/i18n.ts";
import type {
	BudgetPreference,
	InstitutionPreference,
	LanguagePreference,
	Preferences,
	Subject,
} from "../../lib/quiz/types.ts";
import { choiceClass } from "./quizStyles.ts";

const INSTITUTION: readonly InstitutionPreference[] = [
	"public",
	"private",
	"any",
];
const LANGUAGE: readonly LanguagePreference[] = ["bs", "en", "any"];
const BUDGET: readonly BudgetPreference[] = ["free", "upTo2000", "any"];

type PreferenceStepProps = {
	t: Translations["quiz"]["preferences"];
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
						className={`${choiceClass} justify-center text-center shadow-sm py-2 shadow-black/10`}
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

	return (
		<div className="flex flex-col gap-8">
			<fieldset
				aria-describedby="quiz-subjects-hint"
				className="flex flex-col gap-2"
			>
				<legend className="mb-1 font-sans font-bold text-text">
					{t.subjects.legend}
				</legend>
				<p id="quiz-subjects-hint" className="font-sans text-sm text-muted">
					{t.subjects.hint}
				</p>
				<div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:grid-cols-3">
					{subjects.map((subject) => (
						<label
							key={subject}
							className={`${choiceClass} justify-center text-center shadow-sm py-2 shadow-black/10`}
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
			<RadioGroup
				name="budget"
				legend={t.budget.legend}
				options={BUDGET}
				labels={t.budget.options}
				value={value.budget}
				onChange={(budget) => onChange({ ...value, budget })}
			/>
		</div>
	);
}
