type QuizProgressProps = {
	label: string;
	current: number;
	total: number;
};

export default function QuizProgress({
	label,
	current,
	total,
}: QuizProgressProps) {
	const percent = Math.round((current / total) * 100);
	return (
		<div className="flex flex-col gap-3">
			<p className="font-sans text-sm font-bold text-muted">{label}</p>
			<div
				role="progressbar"
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={total}
				aria-valuenow={current}
				className="h-2 w-full overflow-hidden rounded-full bg-sage/70"
			>
				<div
					className="h-full rounded-full bg-text transition-[width] duration-300"
					style={{ width: `${percent}%` }}
				/>
			</div>
		</div>
	);
}
