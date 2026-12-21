import { type PublicProfile, profiles, profileUrl } from "../data/profiles";
import { type DemoQuestion, restoreQuestions } from "./forum/questions";
import type { Locale } from "./locale.ts";
import {
	initialState,
	isQuizState,
	type QuizState,
	STORAGE_KEY,
} from "./quiz/state";

export const categories = [
	"logins",
	"updates",
	"marketing",
	"mentions",
	"universities",
] as const;
export const visibilities = ["public", "members"] as const;
export const prefixes = ["Mr.", "Mrs.", "Ms."] as const;
export const services = ["website", "linkedin", "github", "scholar"] as const;
export type DemoAccount = {
	profile: PublicProfile;
	email: string;
	visibility: (typeof visibilities)[number];
	language: Locale;
	timeZone: string;
	notifications: Record<(typeof categories)[number], boolean> & {
		enabled: boolean;
		quiet: boolean;
		from: string;
		until: string;
	};
	questions: DemoQuestion[];
	bookmarks: string[];
	inactive: boolean;
	sessions: string[];
	history: { device: string; time: number }[];
	quiz: QuizState;
	latest?: { time: number; quiz: QuizState };
};
export type DemoState = {
	active: string | null;
	accounts: DemoAccount[];
	guestQuiz: QuizState;
};
export const devices = [
	{
		id: "desktop",
		name: "Chrome on macOS",
		location: "Sarajevo, BA",
		ip: "192.0.2.14",
	},
	{
		id: "phone",
		name: "Safari on iPhone",
		location: "Mostar, BA",
		ip: "198.51.100.8",
	},
	{
		id: "other",
		name: "Firefox on Windows",
		location: "Sarajevo, BA",
		ip: "203.0.113.9",
	},
];
export const day = 86400000;
export const demoKey = "kudadalje.accounts.v2";
export const viewerKey = "kudadalje.demo-profile";

function createAccount(profile: PublicProfile): DemoAccount {
	return {
		profile,
		email: `${profile.username}@example.com`,
		visibility: "public",
		language: "en",
		timeZone: "Europe/Sarajevo",
		notifications: {
			enabled: true,
			quiet: true,
			from: "22:00",
			until: "07:00",
			logins: true,
			updates: false,
			marketing: false,
			mentions: true,
			universities: true,
		},
		questions: [],
		bookmarks:
			profile.role === "university"
				? []
				: ["ius", "unsa/etf", "ius/fens/softverski-inzinjering"],
		inactive: false,
		sessions: ["phone"],
		history: [
			{ device: "phone", time: Date.now() - day },
			{ device: "other", time: Date.now() - day * 6 },
		],
		quiz: initialState,
	};
}

export function availableZones() {
	return new Set([
		"Europe/Sarajevo",
		"UTC",
		...(Intl.supportedValuesOf?.("timeZone") ?? []),
	]);
}
function validTime(time: number) {
	return Number.isFinite(time) && Math.abs(time) <= 8.64e15;
}
function validAccount(a: DemoAccount) {
	const p = a.profile,
		n = a.notifications;
	const original = profiles.find((x) => x.username === p.username);
	if (!original || original.role !== p.role) return false;
	if (
		![p.firstName, p.lastName, a.email].every(
			(v) => typeof v === "string" && v.trim(),
		) ||
		![p.workplace, p.title, p.bio?.en, p.bio?.bs, p.job?.en, p.job?.bs].every(
			(v) => v === undefined || typeof v === "string",
		) ||
		(p.prefix !== undefined && !prefixes.includes(p.prefix)) ||
		(p.photo !== undefined &&
			p.photo !== original.photo &&
			!(
				typeof p.photo === "string" &&
				p.photo.startsWith("data:image/jpeg;base64,")
			)) ||
		(p.links !== undefined &&
			(!Array.isArray(p.links) ||
				p.links.length > 3 ||
				!p.links.every(
					(l) =>
						services.includes(l.service) &&
						profileUrl(l.href) === l.href &&
						typeof l.href === "string",
				)))
	)
		return false;
	return (
		visibilities.includes(a.visibility) &&
		["en", "bs"].includes(a.language) &&
		availableZones().has(a.timeZone) &&
		typeof a.inactive === "boolean" &&
		Array.isArray(a.bookmarks) &&
		a.bookmarks.every((b) => typeof b === "string") &&
		Array.isArray(a.sessions) &&
		a.sessions.every((id) => devices.some((d) => d.id === id)) &&
		Array.isArray(a.history) &&
		a.history.every(
			(h) => validTime(h.time) && devices.some((d) => h.device === d.id),
		) &&
		[...categories, "enabled", "quiet"].every(
			(k) => typeof n[k as keyof typeof n] === "boolean",
		) &&
		[n.from, n.until].every(
			(v) => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v),
		) &&
		isQuizState(a.quiz) &&
		(!a.latest ||
			(validTime(a.latest.time) &&
				isQuizState(a.latest.quiz) &&
				a.latest.quiz.step.kind === "results"))
	);
}
function read(key: string): unknown {
	try {
		return JSON.parse(sessionStorage.getItem(key) ?? "null");
	} catch {
		return null;
	}
}
export function restoreDemo(): DemoState {
	const raw = read(demoKey);
	let accounts = profiles.map(createAccount);
	try {
		// Migrate old tab data before validation so saved edits survive the change.
		if (Array.isArray(raw)) {
			for (const account of raw) {
				if (account?.visibility === "private") account.visibility = "members";
			}
		}
		if (
			Array.isArray(raw) &&
			raw.length <= profiles.length &&
			raw.every(validAccount) &&
			new Set(raw.map((a) => a.profile.username)).size === raw.length
		) {
			const seen = new Set<string>();
			accounts = raw.map((account: DemoAccount) => ({
				...account,
				questions: restoreQuestions(account.questions, seen),
			}));
		} else {
			const removed = read("kudadalje.demo-bookmarks.lejlabb");
			const expert = accounts.find((a) => a.profile.username === "lejlabb");
			if (expert && Array.isArray(removed))
				expert.bookmarks = expert.bookmarks.filter(
					(_, i) => !removed.includes(["university", "faculty", "program"][i]),
				);
		}
	} catch {
		/* Corrupt storage cannot prevent the demo from opening. */
	}
	let active: string | null = null;
	try {
		const saved = sessionStorage.getItem(viewerKey);
		if (accounts.some((a) => !a.inactive && a.profile.username === saved))
			active = saved;
	} catch {
		/* Memory only */
	}
	const guestQuiz = read(STORAGE_KEY);
	const state = {
		accounts,
		active,
		guestQuiz: isQuizState(guestQuiz) ? guestQuiz : initialState,
	};
	const current = accounts.find((a) => a.profile.username === active);
	return current && !current.sessions.includes("desktop")
		? enterDemo(state, current.profile.username, Date.now())
		: state;
}

export function enterDemo(
	state: DemoState,
	username: string,
	time: number,
	bookmarkKey?: string,
): DemoState {
	return {
		...state,
		active: username,
		accounts: state.accounts.map((a) =>
			a.profile.username === username
				? {
						...a,
						inactive: false,
						bookmarks:
							bookmarkKey && !a.bookmarks.includes(bookmarkKey)
								? [...a.bookmarks, bookmarkKey]
								: a.bookmarks,
						sessions: [
							"desktop",
							...a.sessions.filter((id) => id !== "desktop"),
						],
						history: [
							{ device: "desktop", time },
							...a.history.filter((h) => h.time > time - day * 30),
						],
					}
				: a,
		),
	};
}
export function canSeeProfile(
	account: DemoAccount,
	viewer: PublicProfile | null | undefined,
) {
	return (
		!account.inactive &&
		(account.visibility === "public" ||
			account.profile.username === viewer?.username ||
			(account.visibility === "members" && !!viewer))
	);
}
