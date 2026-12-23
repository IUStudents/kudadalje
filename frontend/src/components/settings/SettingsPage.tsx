import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth";
import { useDemoSession } from "../../lib/demoSession";
import {
	getTranslations,
	type Locale,
	type Translations,
} from "../../lib/locale.ts";
import AccountPage from "../profile/AccountPage";
import AccountSections from "../ui/AccountSections";
import AccountSettings from "./AccountSettings";
import NotificationSettings from "./NotificationSettings";
import ProfileSettings from "./ProfileSettings";
import SecuritySettings from "./SecuritySettings";

const localeRoute = getRouteApi("/{-$locale}");

const sections = {
	profile: ProfileSettings,
	account: AccountSettings,
	security: SecuritySettings,
	notifications: NotificationSettings,
};
const tabs = Object.keys(sections) as (keyof typeof sections)[];
export default function SettingsPage() {
	const { locale } = localeRoute.useRouteContext();
	const navigate = useNavigate();
	const { status, verified } = useAuth();
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"profile" | "settings">;
	} | null>(null);
	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["profile", "settings"])
			.then((t) => {
				if (active) setLoaded({ locale, t });
			})
			.catch((error: unknown) => {
				if (active)
					console.error("Failed to load settings translations", error);
			});
		return () => {
			active = false;
		};
	}, [locale]);
	useEffect(() => {
		if (verified && status === "guest") {
			void navigate({
				to: "/{-$locale}/login",
				params: (prev) => ({ ...prev }),
				replace: true,
			});
		}
	}, [verified, status, navigate]);
	const { account } = useDemoSession();
	if (!verified || status !== "authenticated" || loaded?.locale !== locale)
		return null;
	const { profile, settings } = loaded.t;
	return (
		<AccountPage title={profile.settings}>
			{account && (
				<AccountSections
					key={account.profile.username}
					initial="profile"
					tabs={tabs}
					label={profile.settings}
					labels={settings}
				>
					{(tab) => {
						const Component = sections[tab];
						return <Component account={account} />;
					}}
				</AccountSections>
			)}
		</AccountPage>
	);
}
