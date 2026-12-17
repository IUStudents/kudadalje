import { getRouteApi, Link } from "@tanstack/react-router";
import { useDemoSession } from "../../lib/demoSession";
import { Icon } from "../ui/Icon";

const localeRoute = getRouteApi("/{-$locale}");

const iconStyle =
	"relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-leaf border-[1.5px] border-sage bg-surface text-muted hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:bg-btn-primary-bg aria-pressed:text-btn-primary-text";
const labelStyle =
	"inline-flex min-h-11 min-w-[201px] cursor-pointer items-center justify-center gap-2 rounded-leaf border border-btn-primary-border bg-btn-primary-bg px-4 py-2 font-bold text-btn-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

type BookmarkLabels = { add: string; remove: string; saved?: string };

export default function BookmarkButton({
	id,
	name,
	labels,
}: {
	id: string;
	name: string;
	labels: BookmarkLabels;
}) {
	const { locale } = localeRoute.useRouteContext();
	const { common } = localeRoute.useLoaderData().t;
	const { account, toggleBookmark } = useDemoSession();
	const saved = account?.bookmarks.includes(id) ?? false;
	const label = `${saved ? labels.remove : labels.add} · ${name}`;
	const style = labels.saved ? labelStyle : iconStyle;
	const content = saved ? (
		<>
			<span aria-hidden="true" className="text-xl font-bold leading-none">
				✓
			</span>
			{labels.saved}
		</>
	) : labels.saved ? (
		labels.add
	) : (
		<Icon name="bookmark" className="size-5" />
	);

	return account ? (
		<button
			type="button"
			className={style}
			aria-label={saved && labels.saved ? `${labels.saved} · ${label}` : label}
			title={label}
			aria-pressed={saved}
			onClick={() => toggleBookmark(id)}
		>
			{content}
		</button>
	) : (
		<Link
			to="/{-$locale}/login"
			params={{ locale: locale === "en" ? "en" : undefined }}
			className={style}
			aria-label={`${common.header.login} · ${label}`}
			title={`${common.header.login} · ${label}`}
		>
			{content}
		</Link>
	);
}
