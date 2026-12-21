import displayUrl from "../../../assets/fonts/quiz-export/CrimsonText-SemiBold.ttf?url";
import boldUrl from "../../../assets/fonts/quiz-export/Roboto-Bold.ttf?url";
import regularUrl from "../../../assets/fonts/quiz-export/Roboto-Regular.ttf?url";

const urls = { display: displayUrl, regular: regularUrl, bold: boldUrl };
export type Face = keyof typeof urls;
const bytes = new Map<Face, Promise<ArrayBuffer>>();
export function loadFont(face: Face) {
	let pending = bytes.get(face);
	if (!pending) {
		pending = fetch(urls[face])
			.then((response) => {
				if (!response.ok) throw new Error("Export font unavailable");
				return response.arrayBuffer();
			})
			.catch((error) => {
				bytes.delete(face);
				throw error;
			});
		bytes.set(face, pending);
	}
	return pending;
}

const installed = new Map<Face, Promise<void>>();
export function canvasFont(face: Face, size: number) {
	return `${size}px QuizExport-${face}, sans-serif`;
}
export async function installCanvasFont(face: Face) {
	let pending = installed.get(face);
	if (!pending) {
		pending = loadFont(face)
			.then(async (data) => {
				const font = new FontFace(`QuizExport-${face}`, data);
				document.fonts.add(await font.load());
			})
			.catch((error) => {
				bytes.delete(face);
				installed.delete(face);
				throw error;
			});
		installed.set(face, pending);
	}
	return pending;
}
