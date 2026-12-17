import type { Locale } from "../lib/locale.ts";

export type ProfileLink = {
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

export const profiles: readonly PublicProfile[] = [
	demoProfile,
	{
		username: "emak",
		firstName: "Ema",
		lastName: "Kovačević",
		prefix: "Ms.",
		role: "highSchool",
		bio: {
			en: "I’m exploring computer science and design. Trying to find the right program in Sarajevo.",
			bs: "Zanimaju me računarstvo i dizajn. Tražim pravi studijski program u Sarajevu.",
		},
	},
	{
		username: "adnanh",
		firstName: "Adnan",
		lastName: "Hadžić",
		role: "university",
	},
	{
		username: "ninamaric",
		firstName: "Nina",
		lastName: "Marić",
		prefix: "Ms.",
		role: "alumni",
		job: { en: "Architect", bs: "Arhitektica" },
		workplace: "Studio Forma, Sarajevo",
		bio: {
			en: "I studied architecture at UNSA. Ask me about portfolios, studio classes and my first job.",
			bs: "Studirala sam arhitekturu na UNSA. Pitajte me o portfoliju, vježbama i prvom poslu.",
		},
	},
];

export function profileUrl(value: string) {
	const input = value.trim();
	if (!input || /\s/.test(input)) return;
	try {
		const url = new URL(
			/^[a-z][\w+.-]*:/i.test(input) ? input : `https://${input}`,
		);
		if (
			["http:", "https:"].includes(url.protocol) &&
			url.hostname.includes(".") &&
			!url.username &&
			!url.password
		)
			return url.href;
	} catch {
		return;
	}
}
