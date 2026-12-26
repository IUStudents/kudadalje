import fontkit from "@pdf-lib/fontkit";
import { PageSizes, PDFDocument, type PDFFont, rgb } from "pdf-lib";
import type { Locale } from "../../locale";
import { formatMessage } from "../format";
import type { QuizCopy, QuizResultSummary } from "../resultSummary";
import { UnsupportedNameError } from "./download";
import { renderEmblemPng } from "./emblem";
import { canvasFont, type Face, installCanvasFont, loadFont } from "./fonts";
import { colors, wrap } from "./layout";

function color(hex: string) {
	const value = Number.parseInt(hex.slice(1), 16);
	return rgb(
		(value >> 16) / 255,
		((value >> 8) & 255) / 255,
		(value & 255) / 255,
	);
}
const ink = color(colors.ink),
	wine = color(colors.wine),
	sage = color(colors.sage),
	gold = color(colors.gold);
const [width, height] = PageSizes.A4;
const left = 46,
	right = width - left,
	span = right - left;

// Keep browser shaping for names outside the embedded Latin fonts.
async function renderName(doc: PDFDocument, name: string, missing: string[]) {
	await installCanvasFont("bold");
	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new UnsupportedNameError();
	const scale = 3;
	canvas.width = Math.ceil(span * scale);
	canvas.height = 72;
	const font = canvasFont("bold", 14 * scale);
	ctx.font = font;
	const sample = (char: string) => {
		ctx.clearRect(0, 0, 72, 72);
		ctx.fillText(char, 0, 50);
		return canvas.toDataURL();
	};
	const absent = sample("\u{10ffff}");
	if (missing.some((char) => sample(char) === absent))
		throw new UnsupportedNameError();
	const lines = wrap(name, canvas.width, (s) => ctx.measureText(s).width);
	canvas.height = lines.length * 63;
	ctx.font = font;
	ctx.fillStyle = colors.ink;
	lines.forEach((line, i) => {
		ctx.fillText(line, 0, 46 + i * 63);
	});
	const data = canvas.toDataURL();
	canvas.width = canvas.height = 0;
	return doc.embedPng(data);
}

export async function generateQuizPdf(
	summary: QuizResultSummary,
	t: QuizCopy,
	locale: Locale,
	displayName?: string,
) {
	const doc = await PDFDocument.create();
	doc.setLanguage(locale);
	doc.setTitle(`${t.sharing.reportTitle} · KudaDalje.info`);
	doc.registerFontkit(fontkit);
	const embed = async (face: Face) =>
		doc.embedFont(await loadFont(face), {
			subset: true,
			features: { liga: false, clig: false },
		});
	const [display, regular, bold, watermark] = await Promise.all([
		embed("display"),
		embed("regular"),
		embed("bold"),
		renderEmblemPng(768).then((bytes) => doc.embedPng(bytes)),
	]);

	let page = doc.addPage(PageSizes.A4);
	let y = 0;
	function label(
		value: string,
		x: number,
		baseline: number,
		font: PDFFont,
		size: number,
		fill = ink,
	) {
		page.drawText(value, { x, y: height - baseline, font, size, color: fill });
	}
	function aligned(
		value: string,
		baseline: number,
		font: PDFFont,
		size: number,
		fill = wine,
	) {
		label(
			value,
			right - font.widthOfTextAtSize(value, size),
			baseline,
			font,
			size,
			fill,
		);
	}
	function rect(x: number, top: number, w: number, h: number, fill = sage) {
		page.drawRectangle({
			x,
			y: height - top - h,
			width: w,
			height: h,
			color: fill,
		});
	}
	function lines(value: string, font: PDFFont, size: number, available = span) {
		return wrap(value, available, (line) => font.widthOfTextAtSize(line, size));
	}
	const footer = [t.results.source, t.results.attribution].flatMap((line) =>
		lines(line, regular, 9, span - 100),
	);
	const limit = height - left - footer.length * 13 - 24;
	const watermarkSize = 340;
	function drawWatermark() {
		page.drawImage(watermark, {
			x: (width - watermarkSize) / 2,
			y: (height - watermarkSize) / 2,
			width: watermarkSize,
			height: watermarkSize,
			opacity: 0.07,
		});
	}
	function drawHeader() {
		drawWatermark();
		label("KudaDalje", left, 62, display, 20);
		label(
			".info",
			left + display.widthOfTextAtSize("KudaDalje", 20) + 1,
			62,
			regular,
			12,
			wine,
		);
		aligned(t.sharing.reportTitle, 62, display, 16);
		rect(left, 76, span, 2, wine);
		y = 96;
	}
	function drawFooter() {
		rect(left, limit + 8, span, 1);
		footer.forEach((line, i) => {
			label(line, left, limit + 25 + i * 13, regular, 9, wine);
		});
		aligned("KudaDalje.info", limit + 25, display, 12);
		if (doc.getPageCount() > 1)
			aligned(String(doc.getPageCount()), limit + 38, regular, 9);
	}
	function reserve(block: number) {
		if (y + block > limit) {
			drawFooter();
			page = doc.addPage(PageSizes.A4);
			drawHeader();
		}
		if (y + block > limit) throw new Error("Report block exceeds page");
	}
	function paragraph(
		value: string,
		font: PDFFont,
		size: number,
		lineHeight: number,
		fill = ink,
	) {
		for (const line of lines(value, font, size)) {
			reserve(lineHeight);
			label(line, left, y + size, font, size, fill);
			y += lineHeight;
		}
	}
	drawHeader();
	if (displayName) {
		const name = displayName.normalize("NFC");
		const supported = new Set(bold.getCharacterSet());
		const missing = Array.from(name).filter(
			(c) => !supported.has(c.codePointAt(0) ?? 0),
		);
		if (missing.length) {
			const image = await renderName(doc, name, missing);
			const h = image.height / 3;
			reserve(h);
			page.drawImage(image, {
				x: left,
				y: height - y - h,
				width: span,
				height: h,
			});
			y += h;
		} else paragraph(name, bold, 14, 20);
		y += 9;
	}
	paragraph(t.results.profile.toUpperCase(), bold, 11, 19, wine);
	paragraph(summary.profile.title, display, 24, 35);
	if (summary.profile.code)
		paragraph(
			formatMessage(t.results.code, { code: summary.profile.code }),
			bold,
			11,
			19,
		);
	for (const line of summary.profile.descriptions)
		paragraph(line, regular, 11, 16);
	if (summary.profile.flatMessage) {
		y += 6;
		paragraph(summary.profile.flatMessage, regular, 10.5, 15, wine);
	}
	y += 20;
	reserve(26 + summary.scores.length * 22);
	paragraph(t.results.scoresHeading, bold, 13, 26, wine);
	summary.scores.forEach(({ label: title, value }) => {
		label(title, left, y + 11, regular, 11);
		const barWidth = span - 165;
		rect(left + 104, y + 4, barWidth, 6);
		if (value) rect(left + 104, y + 4, (barWidth * value) / 100, 6, wine);
		aligned(`${value}/100`, y + 11, bold, 10.5);
		y += 22;
	});
	y += 16;
	summary.occupations.forEach((occupation, index) => {
		const program = occupation.programs[0];
		const inset = 34;
		const title = lines(
			occupation.name,
			bold,
			12,
			span - inset - bold.widthOfTextAtSize(occupation.matchLabel, 11) - 16,
		);
		const reasons = [
			occupation.reason,
			program && `${t.results.studyHeading}: ${program.shortLabel}`,
		].flatMap((text) => (text ? lines(text, regular, 10.5, span - inset) : []));
		const warnings = program?.filterWarning
			? lines(program.filterWarning, bold, 10.5, span - inset)
			: [];
		const block =
			title.length * 17 + (reasons.length + warnings.length) * 15 + 26;
		const showHeading = index === 0 || y + block > limit;
		reserve(block + (showHeading ? 28 : 0));
		if (showHeading)
			paragraph(t.results.occupationsHeading, bold, 13, 28, wine);
		rect(left, y, span, 0.7);
		y += 10;
		rect(left, y - 1, 24, 19, gold);
		label(`0${index + 1}`, left + 6, y + 12, bold, 10, wine);
		const matchBaseline = y + 12;
		for (const line of title) {
			label(line, left + inset, y + 12, bold, 12);
			y += 17;
		}
		aligned(occupation.matchLabel, matchBaseline, bold, 11);
		y += 4;
		for (const line of reasons) {
			label(line, left + inset, y + 10.5, regular, 10.5);
			y += 15;
		}
		for (const line of warnings) {
			label(line, left + inset, y + 10.5, bold, 10.5, wine);
			y += 15;
		}
		y += 12;
	});
	drawFooter();
	return new Blob([new Uint8Array(await doc.save())], {
		type: "application/pdf",
	});
}
