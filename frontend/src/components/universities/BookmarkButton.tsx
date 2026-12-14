import { Link } from "@tanstack/react-router";
import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import { Icon } from "../ui/Icon";

const style =
	"inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-leaf border-[1.5px] border-sage bg-surface text-muted hover:bg-alt focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:bg-btn-primary-bg aria-pressed:text-btn-primary-text";
export default function BookmarkButton({
	id,
	name,
}: {
	id: string;
	name: string;
}) {
	const { account, toggleBookmark } = useDemoSession();
	const { profile: t, home } = getTranslations(defaultLocale);
	const saved = account?.bookmarks.includes(id);
	const label = `${saved ? t.remove : t.add} · ${name}`;
	const icon = <Icon name="bookmark" className="size-5" />;
	return account ? (
		<button
			type="button"
			className={style}
			aria-label={label}
			title={label}
			aria-pressed={saved}
			onClick={() => toggleBookmark(id)}
		>
			{saved ? (
				<span aria-hidden="true" className="text-xl font-bold">
					✓
				</span>
			) : (
				icon
			)}
		</button>
	) : (
		<Link
			to="/login"
			className={style}
			aria-label={`${home.header.login} · ${label}`}
			title={`${home.header.login} · ${label}`}
		>
			{icon}
		</Link>
	);
}
