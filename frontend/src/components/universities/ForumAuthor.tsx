import { Link } from "@tanstack/react-router";
import type { ForumReply } from "../../data/universities";
import { canSeeProfile } from "../../lib/demoAccounts";
import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
export default function ForumAuthor({
	item,
	uni,
}: {
	uni: string;
	item: Pick<ForumReply, "username" | "author" | "role">;
}) {
	const { accounts, viewer } = useDemoSession();
	const account = accounts.find((a) => a.profile.username === item.username);
	const t = getTranslations(defaultLocale).profile;
	if (!account || account.inactive)
		return (
			<span>
				{item.author} · {t.roles[item.role]}
			</span>
		);
	const p = account.profile;
	const author = canSeeProfile(account, viewer)
		? `${p.firstName} ${p.lastName.charAt(0)}.`
		: item.author;
	return (
		<Link
			to="/profile/$username"
			params={{ username: p.username }}
			search={{ from: uni }}
			className="inline-flex min-h-11 items-center rounded-sm font-bold text-muted hover:underline focus-visible:outline-2"
		>
			{author} · {t.roles[p.role]}
		</Link>
	);
}
