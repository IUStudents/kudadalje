import type { MouseEvent } from "react";
import type { Translations } from "../../lib/i18n.ts";
import type { Likert } from "../../lib/quiz/types.ts";
import { choiceClass } from "./quizStyles.ts";

const VALUES: readonly Likert[] = [1, 2, 3, 4, 5];

type LikertQuestionProps = {
	t: Translations["quiz"]["likert"];
	questionId: string;
	text: string;
	value: Likert | undefined;
	onAnswer: (value: Likert) => void;
	/** Called after a pointer click so mouse/touch users move on in one tap. */
	onPointerAnswer: () => void;
};

export default function LikertQuestion({
	t,
	questionId,
	text,
	value,
	onAnswer,
	onPointerAnswer,
}: LikertQuestionProps) {
	const hintId = `${questionId}-hint`;

	function handleClick(event: MouseEvent<HTMLInputElement>) {
		// `detail` is 0 for keyboard-triggered clicks (arrow keys, space), so
		// keyboard users can move between options without being advanced.
		if (event.detail > 0) onPointerAnswer();
	}

	return (
		<fieldset aria-describedby={hintId} className="flex flex-col gap-4">
			<legend className="mb-1 font-sans text-sm font-bold text-muted">
				{t.prompt}
			</legend>
			<p className="font-display text-3xl font-semibold text-text">{text}</p>
			<p id={hintId} className="font-sans text-sm text-muted">
				{t.hint}
			</p>
			<div className="flex flex-col gap-2 sm:grid sm:grid-cols-5">
				{VALUES.map((option) => (
					<label
						key={option}
						className={`${choiceClass} sm:flex-col sm:justify-center sm:text-center`}
					>
						<input
							type="radio"
							name={questionId}
							value={option}
							checked={value === option}
							onChange={() => onAnswer(option)}
							onClick={handleClick}
							className="size-5 accent-muted"
						/>
						<span>
							<span
								aria-hidden="true"
								className="mr-1 font-bold sm:mr-0 sm:block"
							>
								{option}
							</span>{" "}
							{t.options[String(option) as keyof typeof t.options]}
						</span>
					</label>
				))}
			</div>
		</fieldset>
	);
}
