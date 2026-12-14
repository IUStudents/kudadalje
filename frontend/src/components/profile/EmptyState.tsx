import { Link } from "@tanstack/react-router";
import { card } from "../ui/FormField";
export default function EmptyState({
	title,
	description,
	action,
	href,
}: {
	title: string;
	description: string;
	action: string;
	href: string;
}) {
	const [to, hash] = href.split("#");
	return (
		<div className={`${card} text-text`}>
			<h2 className="font-display text-2xl font-semibold">{title}</h2>
			<p className="mt-2 text-muted">{description}</p>
			<Link
				to={to}
				hash={hash}
				className="mt-5 inline-flex min-h-11 items-center rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text hover:brightness-95 focus-visible:outline-2"
			>
				{action}
			</Link>
		</div>
	);
}
