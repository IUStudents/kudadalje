// Exports keep the light palette in both UI themes.
export const colors = {
	ink: "#472D30",
	wine: "#723D46",
	sage: "#C9CBA3",
	cream: "#FFFAF0",
	white: "#FFFFFF",
	gold: "#FFE1A8",
	coral: "#E26D5C",
};

// Mirror public/favicon.svg inline so exports stay offline and self-contained.
const FAVICON_VIEWBOX = 64;
const FAVICON_PATHS = [
	{
		fill: "#472d30",
		d: "M22 0h22q20 0 20 20v36q0 8-8 8H22V48H12V16H22Z",
	},
	{
		fill: "#ffe1a8",
		d: "M8 0h30v14q0 2-2 2h-8L18 26l8 22v16h-6Q0 64 0 44V8q0-8 8-8Z",
	},
	{
		fill: "#ffe1a8",
		fillRule: "evenodd" as CanvasFillRule,
		d: "M28 18h13c12 0 19 7 19 19s-7 19-19 19H28v-4l4-1V23l-4-1Zm12 5v28h1c7 0 10-5 10-14s-3-14-10-14Z",
	},
	{
		fill: "#472d30",
		stroke: "#ffe1a8",
		strokeWidth: 4,
		d: "M4 8h16v4l-4 1v12l11-12-3-1V8h12v4l-3 1-11 12 11 16 4 1v4H27L16 29v12l4 1v4H4v-4l4-1V13l-4-1Z",
	},
] as const;

export function drawFavicon(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	size: number,
) {
	ctx.save();
	ctx.translate(x, y);
	const scale = size / FAVICON_VIEWBOX;
	ctx.scale(scale, scale);
	for (const part of FAVICON_PATHS) {
		const path = new Path2D(part.d);
		if ("stroke" in part) {
			ctx.strokeStyle = part.stroke;
			ctx.lineWidth = part.strokeWidth;
			ctx.stroke(path);
		}
		ctx.fillStyle = part.fill;
		if ("fillRule" in part) ctx.fill(path, part.fillRule);
		else ctx.fill(path);
	}
	ctx.restore();
}

export function renderFaviconPng(pixelSize = 256) {
	const canvas = document.createElement("canvas");
	canvas.width = pixelSize;
	canvas.height = pixelSize;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas unavailable");
	try {
		drawFavicon(ctx, 0, 0, pixelSize);
		return canvas.toDataURL("image/png");
	} finally {
		canvas.width = canvas.height = 0;
	}
}

// Use each renderer's font metrics, including for unbroken names.
export function wrap(
	text: string,
	width: number,
	measure: (line: string) => number,
) {
	const lines: string[] = [];
	let line = "";
	for (const word of text.trim().split(/\s+/)) {
		const next = line ? `${line} ${word}` : word;
		if (measure(next) <= width) {
			line = next;
			continue;
		}
		if (line) lines.push(line);
		line = "";
		for (const char of word) {
			if (line && measure(line + char) > width) {
				lines.push(line);
				line = "";
			}
			line += char;
		}
	}
	if (line) lines.push(line);
	return lines;
}
