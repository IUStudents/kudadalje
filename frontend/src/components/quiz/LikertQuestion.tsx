import type { Translations } from "../../lib/locale.ts";
import type { Likert } from "../../lib/quiz/types.ts";
import { choiceClass } from "./quizStyles.ts";

const VALUES: readonly Likert[] = [1, 2, 3, 4, 5];

type LikertQuestionProps = {
	t: Translations<"quiz">["quiz"]["likert"];
	questionId: string;
	text: string;
	value: Likert | undefined;
	onAnswer: (value: Likert) => void;
};

export default function LikertQuestion({
	t,
	questionId,
	text,
	value,
	onAnswer,
}: LikertQuestionProps) {
	const hintId = `${questionId}-hint`;

	return (
		<fieldset aria-describedby={hintId} className="flex flex-col gap-4">
			<legend className="mb-1 font-sans text-sm font-semibold text-muted/85">
				{t.prompt}
			</legend>
			<p className="font-display mb-2 text-3xl font-bold text-text">{text}</p>
			<div className="flex flex-col mb-2 gap-3 sm:grid sm:grid-cols-5">
				{VALUES.map((option) => (
					<label
						key={option}
						className={`${choiceClass} flex-col justify-center text-center shadow-sm px-10 py-4 text-nowrap shadow-black/10`}
					>
						<input
							type="radio"
							name={questionId}
							value={option}
							checked={value === option}
							onChange={() => onAnswer(option)}
							className="sr-only"
						/>
						<span>{t.options[String(option) as keyof typeof t.options]}</span>
					</label>
				))}
			</div>
		</fieldset>
	);
}
