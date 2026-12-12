import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useState,
} from "react";
import { demoProfile, type PublicProfile } from "../data/profiles";

type DemoSession = {
	// Undefined while hydrating, null for a guest.
	viewer: PublicProfile | null | undefined;
	setPreview: (enabled: boolean) => void;
};

const storageKey = "kudadalje.demo-profile";
const Session = createContext<DemoSession | null>(null);

export function DemoSessionProvider({ children }: { children: ReactNode }) {
	const [viewer, setViewer] = useState<DemoSession["viewer"]>();

	useEffect(() => {
		try {
			setViewer(
				sessionStorage.getItem(storageKey) === demoProfile.username
					? demoProfile
					: null,
			);
		} catch {
			setViewer(null);
		}
	}, []);

	function setPreview(enabled: boolean) {
		setViewer(enabled ? demoProfile : null);
		try {
			if (enabled) sessionStorage.setItem(storageKey, demoProfile.username);
			else sessionStorage.removeItem(storageKey);
		} catch {
			// The in-memory preview still works when storage is unavailable.
		}
	}

	return (
		<Session.Provider value={{ viewer, setPreview }}>
			{children}
		</Session.Provider>
	);
}

export function useDemoSession() {
	const session = useContext(Session);
	if (!session) throw new Error("DemoSessionProvider is missing");
	return session;
}
