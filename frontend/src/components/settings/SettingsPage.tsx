import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import {
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import {
	clearSettingsCache,
	SETTINGS_CACHE_TTL_MS,
	type SettingsAccount,
	type SettingsNotifications,
	type SettingsProfile,
	type SettingsSecurity,
	type SettingsTab,
	settingsTabOptions,
	UnauthenticatedError,
} from "../../lib/api";
import { useAuth } from "../../lib/auth";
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

const route = getRouteApi("/{-$locale}/settings/");
const localeRoute = getRouteApi("/{-$locale}");
const tabs = ["profile", "account", "security", "notifications"] as const;

function isSettingsTab(value: unknown): value is SettingsTab {
	return tabs.includes(value as SettingsTab);
}

export default function SettingsPage() {
	const { locale } = localeRoute.useRouteContext();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { status, verified, user, expireSession } = useAuth();
	const userId = status === "authenticated" ? user.id : undefined;
	const selectedTab = route.useSearch().tab ?? "profile";
	const [loaded, setLoaded] = useState<{
		locale: Locale;
		t: Translations<"academicLabels" | "profile" | "settings">;
	} | null>(null);
	const intent = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	useEffect(() => {
		let active = true;
		void getTranslations(locale, ["academicLabels", "profile", "settings"])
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

	const settingsQuery = useQuery({
		...settingsTabOptions(userId ?? "", selectedTab),
		enabled: !!userId && status === "authenticated",
	});

	const goToLogin = useCallback(() => {
		clearSettingsCache(queryClient, userId);
		expireSession();
		void navigate({
			to: "/{-$locale}/login",
			params: (prev) => ({ ...prev }),
			replace: true,
		});
	}, [expireSession, navigate, queryClient, userId]);

	useEffect(() => {
		if (settingsQuery.error instanceof UnauthenticatedError) goToLogin();
		if (verified && status === "guest") goToLogin();
	}, [goToLogin, settingsQuery.error, status, verified]);

	useEffect(() => {
		return () => {
			if (intent.current) clearTimeout(intent.current);
		};
	}, []);

	const cancelIntent = useCallback(() => {
		if (intent.current) clearTimeout(intent.current);
		intent.current = undefined;
	}, []);
	const canPrefetch = useCallback(
		(tab: SettingsTab) => {
			if (tab === selectedTab || status !== "authenticated" || !userId)
				return false;
			const options = settingsTabOptions(userId, tab);
			const state = queryClient.getQueryState(options.queryKey);
			if (state?.fetchStatus === "fetching") return false;
			return (
				!state?.dataUpdatedAt ||
				Date.now() - state.dataUpdatedAt > SETTINGS_CACHE_TTL_MS
			);
		},
		[queryClient, selectedTab, status, userId],
	);
	const prefetch = useCallback(
		(tab: SettingsTab) => {
			if (!userId || !canPrefetch(tab)) return;
			void queryClient
				.prefetchQuery(settingsTabOptions(userId, tab))
				.catch(() => undefined);
		},
		[canPrefetch, queryClient, userId],
	);
	const prefetchAfterHover = useCallback(
		(tab: SettingsTab, event: ReactPointerEvent<HTMLButtonElement>) => {
			cancelIntent();
			if (event.pointerType === "touch" || !canPrefetch(tab)) return;
			intent.current = setTimeout(() => {
				intent.current = undefined;
				prefetch(tab);
			}, 150);
		},
		[canPrefetch, cancelIntent, prefetch],
	);
	const selectTab = useCallback(
		(tab: SettingsTab) => {
			cancelIntent();
			if (tab === selectedTab) return;
			void navigate({
				to: "/{-$locale}/settings",
				params: { locale: locale === "en" ? "en" : undefined },
				search: (prev) => ({
					...prev,
					tab: tab === "profile" ? undefined : tab,
				}),
				resetScroll: false,
			});
		},
		[cancelIntent, locale, navigate, selectedTab],
	);
	const replaceTab = useCallback(
		(
			tab: SettingsTab,
			data:
				| SettingsProfile
				| SettingsAccount
				| SettingsSecurity
				| SettingsNotifications,
		) => {
			if (!userId) return;
			if (tab === "profile" || tab === "account") {
				queryClient.removeQueries({
					queryKey: ["member-profile"],
					type: "inactive",
				});
				void queryClient.invalidateQueries({ queryKey: ["forum"] });
			}
			queryClient.setQueryData(
				[...settingsTabOptions(userId, tab).queryKey],
				data,
			);
		},
		[queryClient, userId],
	);

	if (!loaded || loaded.locale !== locale || !userId) return null;
	const ownerId = userId;
	const { profile, settings } = loaded.t;
	const prefixOptions = (["mr", "mrs", "ms"] as const).map((value) => ({
		value,
		label: loaded.t.academicLabels.namePrefix[value],
	}));

	function activePanel(tab: SettingsTab) {
		const data =
			tab === selectedTab
				? settingsQuery.data
				: queryClient.getQueryData(settingsTabOptions(ownerId, tab).queryKey);
		if (tab === selectedTab && settingsQuery.isPending) {
			return (
				<p role="status" className="text-lg text-muted">
					{settings.loading}
				</p>
			);
		}
		if (tab === selectedTab && (settingsQuery.isError || !data)) {
			return (
				<div className="rounded-campus border-[1.5px] border-sage bg-surface p-6 text-text lg:p-8">
					<p role="alert" className="text-muted">
						{settings.error}
					</p>
					<button
						type="button"
						onClick={() => void settingsQuery.refetch()}
						className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-leaf bg-btn-primary-bg px-5 font-bold text-btn-primary-text focus-visible:outline-2"
					>
						{settings.retry}
					</button>
				</div>
			);
		}
		switch (tab) {
			case "profile":
				if (!data) return null;
				return (
					<ProfileSettings
						data={data as SettingsProfile}
						prefixOptions={prefixOptions}
						onSaved={(data) => replaceTab(tab, data)}
						onAuthFailure={goToLogin}
					/>
				);
			case "account":
				if (!data) return null;
				return (
					<AccountSettings
						data={data as SettingsAccount}
						onSaved={(data) => replaceTab(tab, data)}
						onSessionEnded={goToLogin}
						onAuthFailure={goToLogin}
					/>
				);
			case "security":
				if (!data) return null;
				return (
					<SecuritySettings
						data={data as SettingsSecurity}
						onSaved={(data) => replaceTab(tab, data)}
						onSessionEnded={goToLogin}
						onAuthFailure={goToLogin}
					/>
				);
			case "notifications":
				if (!data) return null;
				return (
					<NotificationSettings
						data={data as SettingsNotifications}
						onSaved={(data) => replaceTab(tab, data)}
						onAuthFailure={goToLogin}
					/>
				);
		}
	}

	return (
		<AccountPage title={profile.settings}>
			<AccountSections
				initial="profile"
				value={isSettingsTab(selectedTab) ? selectedTab : "profile"}
				tabs={tabs}
				label={profile.settings}
				labels={settings}
				onChange={selectTab}
				onPointerEnter={prefetchAfterHover}
				onPointerLeave={(_tab) => cancelIntent()}
				onPointerCancel={(_tab) => cancelIntent()}
				onFocus={prefetch}
			>
				{activePanel}
			</AccountSections>
		</AccountPage>
	);
}
