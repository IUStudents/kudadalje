type IconAccountProps = {
	className?: string;
};

export default function IconAccount({ className }: IconAccountProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className={className}
		>
			<circle
				cx="12"
				cy="8"
				r="3.5"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			<path
				d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	);
}
