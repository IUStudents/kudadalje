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
	type DemoAccount,
	type DemoState,
	demoKey,
	enterDemo,
	restoreDemo,
	viewerKey,
} from "./demoAccounts";
import { type CreateQuestionInput, createQuestion } from "./forum/questions";
import { initialState, type QuizState, STORAGE_KEY } from "./quiz/state";

function useDemoStore() {
	const [state, setState] = useState<DemoState>();
	const [memoryOnly, setMemoryOnly] = useState(false);
	useEffect(() => setState(restoreDemo()), []);
	useEffect(() => {
		if (!state) return;
		try {
			if (!state.active) sessionStorage.removeItem(viewerKey);
			sessionStorage.setItem(demoKey, JSON.stringify(state.accounts));
			if (state.active) sessionStorage.setItem(viewerKey, state.active);
			sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.guestQuiz));
			setMemoryOnly(false);
		} catch {
			setMemoryOnly(true);
		}
	}, [state]);
	const account = state?.accounts.find(
		(a) => a.profile.username === state.active,
	);
	function update(change: (a: DemoAccount) => DemoAccount) {
		setState(
			(prev) =>
				prev && {
					...prev,
					accounts: prev.accounts.map((a) =>
						a.profile.username === prev.active ? change(a) : a,
					),
				},
		);
	}
	// A one-shot focus request for the destination, never persisted in account data.
	const savedOnLogin = useRef<string | undefined>(undefined);
	const takeBookmarkFocus = useCallback((key: string) => {
		if (savedOnLogin.current !== key) return false;
		savedOnLogin.current = undefined;
		return true;
	}, []);
	const askOnLogin = useRef<string | undefined>(undefined);
	const takeQuestionIntent = useCallback((slug: string) => {
		if (askOnLogin.current !== slug) return false;
		askOnLogin.current = undefined;
		return true;
	}, []);
	function login(username: string, bookmarkKey?: string, forumSlug?: string) {
		askOnLogin.current = forumSlug;
		savedOnLogin.current = bookmarkKey;
		const time = Date.now();
		setState((prev) => prev && enterDemo(prev, username, time, bookmarkKey));
	}
	function logout(
		mode: "current" | "all" | "deactivate" | "delete" = "current",
	) {
		setState(
			(prev) =>
				prev && {
					...prev,
					active: null,
					accounts: prev.accounts.flatMap((a) => {
						if (a.profile.username !== prev.active) return [a];
						if (mode === "delete") return [];
						return [
							{
								...a,
								inactive: mode === "deactivate",
								sessions:
									mode === "current"
										? a.sessions.filter((id) => id !== "desktop")
										: [],
							},
						];
					}),
				},
		);
	}
	async function submitQuestion(input: CreateQuestionInput) {
		const question = createQuestion(account, input);
		update((owner) =>
			owner.profile.username === account?.profile.username
				? { ...owner, questions: [question, ...owner.questions] }
				: owner,
		);
		return question;
	}
	function toggleBookmark(key: string) {
		update((a) => ({
			...a,
			bookmarks: a.bookmarks.includes(key)
				? a.bookmarks.filter((k) => k !== key)
				: [...a.bookmarks, key],
		}));
	}
	function setQuiz(quiz: QuizState) {
		if (!state) return;
		if (!account) {
			setState((prev) => prev && { ...prev, guestQuiz: quiz });
			return;
		}
		const time = Date.now();
		update((a) => ({
			...a,
			quiz,
			latest:
				quiz.step.kind === "results" && a.profile.role === "highSchool"
					? { time, quiz }
					: a.latest,
		}));
	}
	return {
		ready: !!state,
		accounts: state?.accounts ?? [],
		account,
		viewer: state ? (account?.profile ?? null) : undefined,
		login,
		takeBookmarkFocus,
		takeQuestionIntent,
		submitQuestion,
		logout,
		update,
		toggleBookmark,
		memoryOnly,
		quiz: account?.quiz ?? state?.guestQuiz ?? initialState,
		setQuiz,
	};
}
const Session = createContext<ReturnType<typeof useDemoStore> | null>(null);
export function DemoSessionProvider({ children }: { children: ReactNode }) {
	const value = useDemoStore();
	return <Session.Provider value={value}>{children}</Session.Provider>;
}
export function useDemoSession() {
	const session = useContext(Session);
	if (!session) throw new Error("DemoSessionProvider is missing");
	return session;
}
