import type { QuizCopy, QuizResultSummary } from "../resultSummary";
import { canvasFont, type Face, installCanvasFont } from "./fonts";
import { colors as c, drawFavicon, wrap } from "./layout";

function encodePng(canvas: HTMLCanvasElement) {
	return new Promise<Blob>((resolve, reject) =>
		canvas.toBlob((blob) => {
			if (blob) resolve(blob);
			else reject(new Error("PNG encoding failed"));
		}, "image/png"),
	);
}

export async function generateQuizPng(summary: QuizResultSummary, t: QuizCopy) {
	await Promise.all([
		installCanvasFont("display"),
		installCanvasFont("regular"),
		installCanvasFont("bold"),
	]);
	const canvas = document.createElement("canvas");
	canvas.width = 1080;
	canvas.height = 1350;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas unavailable");
	try {
		drawCard(ctx, summary, t);
		return await encodePng(canvas);
	} finally {
		canvas.width = canvas.height = 0;
	}
}

function drawCard(
	ctx: CanvasRenderingContext2D,
	summary: QuizResultSummary,
	t: QuizCopy,
) {
	const { sharing } = t;
	const left = 72,
		right = 1008;
	function box(
		x: number,
		y: number,
		w: number,
		h: number,
		color: string,
		radii: number | number[] = 0,
	) {
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.roundRect(x, y, w, h, radii);
		ctx.fill();
	}
	function text(
		label: string,
		x: number,
		y: number,
		size: number,
		face: Face = "regular",
		color = c.ink,
		align: CanvasTextAlign = "left",
	) {
		ctx.font = canvasFont(face, size);
		ctx.fillStyle = color;
		ctx.textAlign = align;
		ctx.fillText(label, x, y);
		return ctx.measureText(label).width;
	}
	function fitText(
		label: string,
		maxWidth: number,
		size: number,
		min: number,
		maxLines: number,
		face: Face,
	) {
		for (let fontSize = size; fontSize >= min; fontSize -= 2) {
			ctx.font = canvasFont(face, fontSize);
			const lines = wrap(
				label,
				maxWidth,
				(line) => ctx.measureText(line).width,
			);
			if (lines.length <= maxLines) return { lines, fontSize };
		}
		throw new Error("Export label exceeds card");
	}
	function ellipsis(label: string, maxWidth: number, size: number) {
		ctx.font = canvasFont("regular", size);
		if (ctx.measureText(label).width <= maxWidth) return label;
		let end = label.length;
		while (end && ctx.measureText(`${label.slice(0, end)}…`).width > maxWidth)
			end--;
		return `${label.slice(0, end).trimEnd()}…`;
	}
	box(0, 0, 1080, 1350, c.cream);
	drawFavicon(ctx, left, 70, 48);
	const brandX = left + 62;
	const brandWidth = text("KudaDalje", brandX, 112, 54, "display");
	text(".info", brandX + brandWidth + 3, 112, 32, "regular", c.wine);
	// A small three-leaf mark echoes the site's asymmetric corners.
	for (const [index, color] of [c.sage, c.gold, c.coral].entries()) {
		box(
			right - 126 + index * 46,
			100 - index * 14,
			34,
			28 + index * 14,
			color,
			[18, 4],
		);
	}
	box(left, 150, 936, 3, c.sage);
	text(sharing.myProfile.toUpperCase(), left, 209, 29, "bold", c.wine);
	const title = fitText(summary.profile.title, 936, 86, 58, 1, "display");
	text(summary.profile.title, left, 300, title.fontSize, "display");
	if (summary.profile.flatMessage)
		text(sharing.even, left, 345, 29, "regular", c.wine);

	box(left, 373, 936, 371, c.sage, [18, 54]);
	box(left + 3, 376, 930, 365, c.white, [16, 51]);
	summary.scores.forEach(({ value, label }, index) => {
		const y = 427 + index * 54;
		text(
			label,
			109,
			y,
			32,
			index < summary.profile.descriptions.length ? "bold" : "regular",
		);
		box(365, y - 21, 460, 19, c.sage, 10);
		if (value) box(365, y - 21, (460 * value) / 100, 19, c.wine, 10);
		text(`${value}/100`, 971, y, 31, "bold", c.wine, "right");
	});

	if (summary.occupations.length)
		text(sharing.myOccupations, left, 823, 54, "display");
	summary.occupations.forEach(({ name, percent, programs }, index) => {
		const y = 852 + index * 108;
		box(left, y, 936, 2, c.sage);
		const { lines, fontSize } = fitText(name, 690, 36, 30, 2, "bold");
		const program = programs[0]?.shortLabel;
		const start = y + 54 - (lines.length - 1) * 19 - (program ? 15 : 0) + 12;
		text(`0${index + 1}`, left, y + 65, 32, "bold", c.wine);
		lines.forEach((line, i) => {
			text(line, 147, start + i * 38, fontSize, "bold");
		});
		if (program)
			text(
				ellipsis(program, 690, 25),
				147,
				start + (lines.length - 1) * 38 + 29,
				25,
				"regular",
				c.wine,
			);
		box(867, y + 23, 141, 62, c.gold, [12, 32]);
		text(`${percent}%`, 937, y + 67, 37, "bold", c.ink, "center");
	});
	text(sharing.source, left, 1222, 27, "regular", c.wine);
	box(left, 1256, 640, 4, c.wine);
	text("KudaDalje.info", right, 1269, 37, "display", c.wine, "right");
}
