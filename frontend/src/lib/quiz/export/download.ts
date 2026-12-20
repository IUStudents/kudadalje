import type { Locale } from "../../locale";

export type Download = { url: string; filename: string };
export class UnsupportedNameError extends Error {}

export function downloadBlob(
	blob: Blob,
	locale: Locale,
	format: "pdf" | "png",
): Download {
	const base = locale === "bs" ? "rezultati-kviza" : "quiz-results";
	const filename = `kudadalje-${base}-${locale}.${format}`;
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	try {
		link.click();
	} catch (error) {
		URL.revokeObjectURL(url);
		throw error;
	} finally {
		link.remove();
	}
	return { url, filename };
}
