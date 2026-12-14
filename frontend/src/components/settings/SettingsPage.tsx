import { useDemoSession } from "../../lib/demoSession";
import { defaultLocale, getTranslations } from "../../lib/i18n";
import AccountPage from "../profile/AccountPage";
import AccountSections from "../ui/AccountSections";
import AccountSettings from "./AccountSettings";
import NotificationSettings from "./NotificationSettings";
import ProfileSettings from "./ProfileSettings";
import SecuritySettings from "./SecuritySettings";

const sections = {
	profile: ProfileSettings,
	account: AccountSettings,
	security: SecuritySettings,
	notifications: NotificationSettings,
};
const tabs = Object.keys(sections) as (keyof typeof sections)[];
export default function SettingsPage() {
	const { account } = useDemoSession();
	const { profile, settings } = getTranslations(defaultLocale);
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
