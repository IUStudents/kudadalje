let svgPromise: Promise<string> | undefined;

function loadEmblemSvg(): Promise<string> {
	if (!svgPromise) {
		svgPromise = fetch("/favicon.svg")
			.then((response) => {
				if (!response.ok) throw new Error("Export emblem unavailable");
				return response.text();
			})
			.catch((error) => {
				svgPromise = undefined;
				throw error;
			});
	}
	return svgPromise;
}

export async function loadEmblemImage(): Promise<HTMLImageElement> {
	const svg = await loadEmblemSvg();
	const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	try {
		return await new Promise<HTMLImageElement>((resolve, reject) => {
			const image = new Image();
			image.onload = () => resolve(image);
			image.onerror = () => reject(new Error("Export emblem decode failed"));
			image.src = url;
		});
	} finally {
		URL.revokeObjectURL(url);
	}
}

const pngCache = new Map<number, Promise<Uint8Array>>();

export function renderEmblemPng(size = 768): Promise<Uint8Array> {
	let pending = pngCache.get(size);
	if (!pending) {
		pending = loadEmblemImage()
			.then(
				(image) =>
					new Promise<Uint8Array>((resolve, reject) => {
						const canvas = document.createElement("canvas");
						canvas.width = size;
						canvas.height = size;
						const ctx = canvas.getContext("2d");
						if (!ctx) {
							canvas.width = canvas.height = 0;
							reject(new Error("Canvas unavailable"));
							return;
						}
						ctx.drawImage(image, 0, 0, size, size);
						canvas.toBlob((blob) => {
							canvas.width = canvas.height = 0;
							if (!blob) {
								reject(new Error("Emblem PNG encoding failed"));
								return;
							}
							void blob
								.arrayBuffer()
								.then((buffer) => resolve(new Uint8Array(buffer)), reject);
						}, "image/png");
					}),
			)
			.catch((error) => {
				pngCache.delete(size);
				throw error;
			});
		pngCache.set(size, pending);
	}
	return pending;
}
