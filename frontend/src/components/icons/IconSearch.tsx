type IconSearchProps = {
	className?: string;
};

export default function IconSearch({ className }: IconSearchProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className={className}
		>
			<circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" />
			<path
				d="M15.5 15.5L20 20"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	);
}
