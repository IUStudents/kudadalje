import { useQueryClient } from "@tanstack/react-query";
import {
	type ParsedLocation,
	useLocation,
	useRouter,
} from "@tanstack/react-router";
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import {
	type AuthUser,
	clearDashboardCache,
	getCurrentUser,
	type LoginRequest,
	profileKey,
	login as signIn,
	logout as signOut,
	UnauthenticatedError,
} from "./api";

const sessionKey = ["auth", "me"] as const;
type Session =
	| { status: "loading" | "guest" | "error"; user: null }
	| { status: "authenticated"; user: AuthUser };

function locationKey(location: ParsedLocation) {
	return `${location.state.__TSR_key}:${location.href}`;
}

function useSessionState() {
	const router = useRouter();
	const client = useQueryClient();
	const currentKey = useLocation({ select: locationKey });
	const [session, setSession] = useState<Session>({
		status: "loading",
		user: null,
	});
	const [checkedKey, setCheckedKey] = useState<string>();
	const checkedKeyRef = useRef<string | undefined>(undefined);
	const [loggingOut, setLoggingOut] = useState(false);
	const [logoutError, setLogoutError] = useState(false);
	const changing = useRef(false);
	const deferredCheck = useRef(false);
	const revision = useRef(0);
	const owner = useRef<string | undefined>(undefined);

	const apply = useCallback(
		(next: Session, key: string) => {
			const previousOwner = owner.current;
			if (previousOwner !== next.user?.id)
				client.removeQueries({ queryKey: ["forum"] });
			if (!next.user || previousOwner !== next.user.id) {
				clearDashboardCache(client, previousOwner);
				client.removeQueries({ queryKey: ["member-profile"] });
				client.removeQueries({ queryKey: profileKey });
				setLogoutError(false);
			}
			owner.current = next.user?.id;
			setSession(next);
			checkedKeyRef.current = key;
			setCheckedKey(key);
		},
		[client],
	);

	// All consumers share one in-flight request. Each completed navigation still
	// needs a new check once the previous request has settled.
	const check = useCallback(
		async (location: ParsedLocation) => {
			if (changing.current) {
				deferredCheck.current = true;
				return;
			}
			const id = ++revision.current;
			const key = locationKey(location);
			try {
				const { user } = await client.query({
					queryKey: sessionKey,
					queryFn: ({ signal }) => getCurrentUser(signal),
					staleTime: 0,
					gcTime: 0,
					retry: false,
					networkMode: "always",
				});
				if (id === revision.current)
					apply({ status: "authenticated", user }, key);
			} catch (error) {
				if (id !== revision.current) return;
				apply(
					{
						status: error instanceof UnauthenticatedError ? "guest" : "error",
						user: null,
					},
					key,
				);
			}
		},
		[apply, client],
	);

	const refreshSession = useCallback(
		() => check(router.state.location),
		[check, router],
	);
	useEffect(() => {
		const unsubscribe = router.subscribe(
			"onResolved",
			({ fromLocation, toLocation }) => {
				const isVerifiedDashboardTabNavigation =
					fromLocation?.pathname === toLocation.pathname &&
					/^\/(?:en\/)?dashboard$/.test(toLocation.pathname) &&
					fromLocation.searchStr !== toLocation.searchStr &&
					checkedKeyRef.current === locationKey(fromLocation);
				const isVerifiedSettingsTabNavigation =
					fromLocation?.pathname === toLocation.pathname &&
					/^\/(?:en\/)?settings$/.test(toLocation.pathname) &&
					fromLocation.searchStr !== toLocation.searchStr &&
					checkedKeyRef.current === locationKey(fromLocation);
				const isVerifiedUniversityTabNavigation =
					fromLocation?.pathname === toLocation.pathname &&
					/^\/(?:en\/)?universities\/[^/]+$/.test(toLocation.pathname) &&
					fromLocation.searchStr !== toLocation.searchStr &&
					checkedKeyRef.current === locationKey(fromLocation);
				if (
					isVerifiedDashboardTabNavigation ||
					isVerifiedSettingsTabNavigation ||
					isVerifiedUniversityTabNavigation
				) {
					const key = locationKey(toLocation);
					checkedKeyRef.current = key;
					setCheckedKey(key);
					return;
				}
				void check(toLocation);
			},
		);
		void refreshSession();
		const focus = () => void refreshSession();
		window.addEventListener("focus", focus);
		return () => {
			revision.current++;
			unsubscribe();
			window.removeEventListener("focus", focus);
		};
	}, [router, check, refreshSession]);

	const cancelCheck = useCallback(() => {
		revision.current++;
		client.removeQueries({ queryKey: sessionKey, exact: true });
	}, [client]);

	const expireSession = useCallback(() => {
		cancelCheck();
		apply({ status: "guest", user: null }, locationKey(router.state.location));
	}, [apply, cancelCheck, router]);

	// A completed mutation supersedes checks requested while cookies were changing.
	// On failure, replay a skipped navigation or focus check against the server.
	function finishChange(success: boolean) {
		changing.current = false;
		if (!success && deferredCheck.current) void refreshSession();
		deferredCheck.current = false;
	}

	async function login(input: LoginRequest) {
		if (changing.current) return;
		changing.current = true;
		cancelCheck();
		clearDashboardCache(client, owner.current);
		client.removeQueries({ queryKey: profileKey });
		try {
			const { user } = await signIn(input);
			apply(
				{ status: "authenticated", user },
				locationKey(router.state.location),
			);
		} catch (error) {
			finishChange(false);
			throw error;
		}
		finishChange(true);
	}

	async function logout() {
		if (changing.current) return;
		changing.current = true;
		clearDashboardCache(client, owner.current);
		setLoggingOut(true);
		setLogoutError(false);
		cancelCheck();
		try {
			await signOut();
		} catch (error) {
			if (!(error instanceof UnauthenticatedError)) {
				setLogoutError(true);
				finishChange(false);
				return;
			}
		} finally {
			setLoggingOut(false);
		}
		finishChange(true);
		expireSession();
		if (
			!router.state.matches.some(
				(match) => match.routeId === "/{-$locale}/dashboard",
			)
		) {
			void router.navigate({
				to: "/{-$locale}/login",
				params: (prev) => ({ ...prev }),
				replace: true,
			});
		}
	}
	return {
		...session,
		isAuthenticated: session.status === "authenticated",
		verified: checkedKey === currentKey,
		login,
		logout,
		refreshSession,
		expireSession,
		loggingOut,
		logoutError,
	};
}

const AuthContext = createContext<ReturnType<typeof useSessionState> | null>(
	null,
);
export function AuthProvider({ children }: { children: ReactNode }) {
	const value = useSessionState();
	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
	const auth = useContext(AuthContext);
	if (!auth) throw new Error("AuthProvider is missing");
	return auth;
}
