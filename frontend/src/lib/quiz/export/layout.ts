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
