import bs from "../../content/i18n/bs.json";
import en from "../../content/i18n/en.json";

export type Locale = "en" | "bs";
export type Translations = typeof en;

const translations: Record<Locale, Translations> = {
	en,
	bs: bs as Translations,
};

export function getTranslations(locale: Locale = "en"): Translations {
	return translations[locale];
}

export const defaultLocale: Locale = "en";
