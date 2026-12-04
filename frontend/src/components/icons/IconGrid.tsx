type IconGridProps = {
	className?: string;
};

export default function IconGrid({ className }: IconGridProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className={className}
		>
			<rect
				x="3.5"
				y="3.5"
				width="7"
				height="7"
				rx="1.5"
				stroke="currentColor"
				strokeWidth="2"
			/>
			<rect
				x="13.5"
				y="3.5"
				width="7"
				height="7"
				rx="1.5"
				stroke="currentColor"
				strokeWidth="2"
			/>
			<rect
				x="3.5"
				y="13.5"
				width="7"
				height="7"
				rx="1.5"
				stroke="currentColor"
				strokeWidth="2"
			/>
			<rect
				x="13.5"
				y="13.5"
				width="7"
				height="7"
				rx="1.5"
				stroke="currentColor"
				strokeWidth="2"
			/>
		</svg>
	);
}
