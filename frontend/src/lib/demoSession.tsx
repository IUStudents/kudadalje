import {
	createContext,
	type ReactNode,
	type SetStateAction,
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
import {
	type CreateQuestionInput,
	createQuestion,
	editQuestion,
	removeQuestion,
	type UpdateQuestionInput,
} from "./forum/questions";
import { initialState, type QuizState, STORAGE_KEY } from "./quiz/state";

function useDemoStore() {
	const [state, renderState] = useState<DemoState>();
	// Resolve writes against the latest session even before React renders a batched change.
	const current = useRef<DemoState | undefined>(undefined);
	const setState = useCallback(
		(change: SetStateAction<DemoState | undefined>) => {
			current.current =
				typeof change === "function" ? change(current.current) : change;
			renderState(current.current);
		},
		[],
	);
	const [memoryOnly, setMemoryOnly] = useState(false);
	useEffect(() => setState(restoreDemo()), [setState]);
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
	function questionOwner(id?: string) {
		const latest = current.current;
		const owner = latest?.accounts.find(
			(a) => a.profile.username === latest.active,
		);
		if (
			!account ||
			!owner ||
			owner.inactive ||
			owner.profile.username !== account.profile.username ||
			(id !== undefined &&
				owner.questions.find((q) => q.id === id) !==
					account.questions.find((q) => q.id === id))
		) {
			throw new Error("Stale question session");
		}
		return owner;
	}
	async function submitQuestion(input: CreateQuestionInput) {
		const owner = questionOwner();
		const question = createQuestion(owner, input);
		update((a) => ({ ...a, questions: [question, ...a.questions] }));
		return question;
	}
	async function updateQuestion(input: UpdateQuestionInput) {
		const owner = questionOwner(input.id);
		const question = editQuestion(owner, input);
		if (!owner.questions.includes(question)) {
			update((a) => ({
				...a,
				questions: a.questions.map((q) =>
					q.id === question.id ? question : q,
				),
			}));
		}
		return question;
	}
	async function deleteQuestion(id: string) {
		const questions = removeQuestion(questionOwner(id), id);
		update((a) => ({ ...a, questions }));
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
		updateQuestion,
		deleteQuestion,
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
