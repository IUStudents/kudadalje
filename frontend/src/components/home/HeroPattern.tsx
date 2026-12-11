import { useEffect, useRef } from "react";

const sampleInterval = 100;
const holdTime = 150;
const fadeTime = 600;
const lifetime = holdTime + fadeTime;
const poolSize = Math.ceil(lifetime / sampleInterval);

function randomPoint() {
	return { x: Math.random(), y: Math.random() };
}

function positionSpot(
	spot: HTMLElement,
	point: ReturnType<typeof randomPoint>,
) {
	// Percentages keep every sample anchored to the hero when it resizes.
	spot.style.left = `${point.x * 100}%`;
	spot.style.top = `${point.y * 100}%`;
}

export default function HeroPattern() {
	const glowRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const glow = glowRef.current;
		if (!glow) return;

		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const light = document.createElement("span");
		const trail = Array.from({ length: poolSize }, () =>
			document.createElement("span"),
		);
		glow.append(...trail, light);

		let frame = 0;
		let inView = false;
		let position = randomPoint();
		let start = position;
		let end = position;
		let startedAt = 0;
		let duration = 0;
		let lastSample = -Infinity;
		let nextSample = 0;

		const tick = (now: number) => {
			if (now >= startedAt + duration) {
				start = position;
				end = randomPoint();
				startedAt = now;
				const distance = Math.hypot(
					(end.x - start.x) * glow.clientWidth,
					(end.y - start.y) * glow.clientHeight,
				);
				duration = Math.max(900, distance / 0.12);
			}
			const t = (now - startedAt) / duration;
			const eased = t * t * (3 - 2 * t);
			position = {
				x: start.x + (end.x - start.x) * eased,
				y: start.y + (end.y - start.y) * eased,
			};
			positionSpot(light, position);
			light.style.opacity = "1";

			const sample = trail[nextSample];
			if (sample && now - lastSample >= sampleInterval) {
				positionSpot(sample, position);
				sample.animate(
					[
						{ opacity: 1 },
						{ opacity: 1, offset: holdTime / lifetime },
						{ opacity: 0 },
					],
					{ duration: lifetime },
				);
				lastSample = now;
				nextSample = (nextSample + 1) % poolSize;
			}
			frame = requestAnimationFrame(tick);
		};

		function updateMotion() {
			cancelAnimationFrame(frame);
			if (inView && !document.hidden && !reducedMotion.matches) {
				duration = 0;
				lastSample = -Infinity;
				frame = requestAnimationFrame(tick);
			} else {
				light.style.opacity = "0";
				for (const sample of trail) {
					for (const animation of sample.getAnimations()) animation.cancel();
				}
			}
		}

		const observer = new IntersectionObserver(([entry]) => {
			inView = entry?.isIntersecting ?? false;
			updateMotion();
		});
		observer.observe(glow);
		reducedMotion.addEventListener("change", updateMotion);
		document.addEventListener("visibilitychange", updateMotion);
		return () => {
			observer.disconnect();
			reducedMotion.removeEventListener("change", updateMotion);
			document.removeEventListener("visibilitychange", updateMotion);
			cancelAnimationFrame(frame);
			glow.replaceChildren();
		};
	}, []);

	return (
		<div
			aria-hidden="true"
			className="hero-pattern max-lg:top-(--academic-pattern-offset)"
		>
			<div className="hero-pattern-glow" ref={glowRef} />
		</div>
	);
}
