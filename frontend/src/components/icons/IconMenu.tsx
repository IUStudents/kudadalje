type IconMenuProps = {
	className?: string;
};

export default function IconMenu({ className }: IconMenuProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className={className}
		>
			<path
				d="M3 18V16H21V18H3ZM3 13V11H21V13H3ZM3 8V6H21V8H3Z"
				fill="currentColor"
			/>
		</svg>
	);
}
