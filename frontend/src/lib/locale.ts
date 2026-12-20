import type about from "../../content/locale/en/about.json";
import type academicLabels from "../../content/locale/en/academicLabels.json";
import type auth from "../../content/locale/en/auth.json";
import type common from "../../content/locale/en/common.json";
import type compare from "../../content/locale/en/compare.json";
import type contact from "../../content/locale/en/contact.json";
import type home from "../../content/locale/en/home.json";
import type privacy from "../../content/locale/en/privacy.json";
import type profile from "../../content/locale/en/profile.json";
import type programDetail from "../../content/locale/en/programDetail.json";
import type quiz from "../../content/locale/en/quiz.json";
import type settings from "../../content/locale/en/settings.json";
import type survey from "../../content/locale/en/survey.json";
import type terms from "../../content/locale/en/terms.json";
import type universityDetail from "../../content/locale/en/universityDetail.json";
import type universityDirectory from "../../content/locale/en/universityDirectory.json";

export type Locale = "en" | "bs";
export const defaultLocale: Locale = "bs";

// Add new json files here
type Namespaces = {
	about: typeof about;
	academicLabels: typeof academicLabels;
	auth: typeof auth;
	common: typeof common;
	compare: typeof compare;
	contact: typeof contact;
	home: typeof home;
	privacy: typeof privacy;
	profile: typeof profile;
	programDetail: typeof programDetail;
	quiz: typeof quiz;
	settings: typeof settings;
	survey: typeof survey;
	terms: typeof terms;
	universityDetail: typeof universityDetail;
	universityDirectory: typeof universityDirectory;
};

export type Namespace = keyof Namespaces;
export type Translations<N extends Namespace> = Pick<Namespaces, N>;

// Vite makes each json file a separate lazy chunk
const files = import.meta.glob<unknown>("../../content/locale/*/*.json", {
	import: "default",
});

export async function getTranslations<N extends Namespace>(
	locale: Locale,
	namespaces: readonly N[],
): Promise<Translations<N>> {
	const entries = await Promise.all(
		namespaces.map(async (ns) => {
			const load = files[`../../content/locale/${locale}/${ns}.json`];
			if (!load)
				throw new Error(`Missing translation file: ${locale}/${ns}.json`);
			return [ns, await load()] as const;
		}),
	);

	return Object.fromEntries(entries) as Translations<N>;
}
