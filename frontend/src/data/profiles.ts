import type { Locale } from "../lib/i18n";

type ProfileLink = {
	service: "website" | "linkedin" | "github" | "scholar";
	href: string;
};

type Localized = Record<Locale, string>;

export type PublicProfile = {
	username: string;
	firstName: string;
	lastName: string;
	prefix?: "Mr." | "Mrs." | "Ms.";
	photo?: string;
	bio?: Localized;
	job?: Localized;
	workplace?: string;
	links?: readonly ProfileLink[];
} & (
	| { role: "highSchool" | "university"; title?: never }
	| { role: "alumni" | "expert"; title?: string }
);

// Public example only. A preview flag must never grant access to account data.
export const demoProfile: PublicProfile = {
	username: "lejlabb",
	firstName: "Lejla",
	lastName: "Babić",
	role: "expert",
	title: "Dr.",
	photo: "/assets/avatars/lejla.svg",
	bio: {
		en: "I teach computer science and mentor students interested in software engineering.",
		bs: "Predajem računarstvo i mentorica sam studentima koje zanima softversko inžinjerstvo.",
	},
	job: { en: "Assistant Professor", bs: "Docentica" },
	workplace: "IUS, Sarajevo",
	links: [
		{ service: "website", href: "https://www.ius.edu.ba/" },
		{ service: "linkedin", href: "https://www.linkedin.com/" },
		{ service: "github", href: "https://github.com/" },
	],
};
