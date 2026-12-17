import type { Translations } from "../../lib/locale.ts";
import {
	primaryButtonClass,
	primaryButtonClassInverse,
	secondaryButtonClassInverse,
} from "./quizStyles.ts";

type QuizIntroProps = {
	t: Translations<"quiz">["quiz"];
	hasProgress: boolean;
	onStart: () => void;
	onResume: () => void;
};

export default function QuizIntro({
	t,
	hasProgress,
	onStart,
	onResume,
}: QuizIntroProps) {
	return (
		<div className="flex flex-col gap-6">
			<p className="font-sans text-lg text-text">{t.intro.lead}</p>
			<ol className="flex list-decimal flex-col gap-2 pl-6 font-sans text-text">
				{t.intro.steps.map((step) => (
					<li key={step}>{step}</li>
				))}
			</ol>
			<p className="font-sans text-sm text-muted">{t.intro.duration}</p>
			<div className="flex flex-col gap-3 sm:flex-row">
				{hasProgress ? (
					<button
						type="button"
						className={`${secondaryButtonClassInverse} hover:scale-[1.05] flex-1 sm:flex-none`}
						onClick={onResume}
					>
						{t.intro.resume}
					</button>
				) : null}
				<button
					type="button"
					className={`${hasProgress ? primaryButtonClassInverse : primaryButtonClass} hover:scale-[1.05] flex-1 sm:flex-none`}
					onClick={onStart}
				>
					{t.intro.start}
				</button>
			</div>
		</div>
	);
}
