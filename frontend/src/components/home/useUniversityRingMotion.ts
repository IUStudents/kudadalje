import { type RefObject, useEffect } from "react";

const orbitDuration = 36_000;
const settleDuration = 250;

function clampProgress(progress: number) {
	return Math.min(1, Math.max(0, progress));
}

function smoothStep(progress: number) {
	return progress * progress * (3 - 2 * progress);
}

export default function useUniversityRingMotion(
	sceneRef: RefObject<HTMLDivElement | null>,
) {
	useEffect(() => {
		const scene = sceneRef.current;
		const track = scene?.querySelector(".university-ring-cards");
		if (!scene || !track) return;

		const cards = Array.from(
			track.querySelectorAll<HTMLAnchorElement>(".university-ring-card"),
		);
		const count = cards.length;
		if (count < 2) return;

		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0;
		let position = 0;
		let lastFrame: number | undefined;
		let inView = false;
		let hovering = false;
		let keyboardFocus = false;
		let settle: { from: number; to: number; startedAt: number } | undefined;

		const draw = () => {
			// Each whole step hands the front of the deck to the next university.
			position = (position + count) % count;
			const outgoing = Math.floor(position);
			const incoming = (outgoing + 1) % count;
			const progress = position - outgoing;
			const blend = 0.7 * progress + 0.3 * smoothStep(progress);
			const front = progress < 0.5 ? outgoing : incoming;
			const travel = Math.sin(Math.PI * progress);

			for (const [index, card] of cards.entries()) {
				const opacity =
					index === outgoing ? 1 - blend : index === incoming ? blend : 0;
				const horizontal = index === outgoing ? travel : -travel;
				const scale = 0.44 + 0.56 * opacity;
				card.style.setProperty("--card-travel", String(horizontal));
				card.style.setProperty("--card-depth", String(1 - opacity));
				card.style.setProperty("--card-scale", String(scale));
				card.style.setProperty("--card-opacity", String(opacity));
				card.style.zIndex = index === front ? "2" : "1";
				card.toggleAttribute("data-front", index === front);
			}
		};

		function tick(now: number) {
			frame = 0;
			if (settle) {
				const progress = clampProgress(
					(now - settle.startedAt) / settleDuration,
				);
				const eased = 1 - (1 - progress) ** 3;
				position = settle.from + (settle.to - settle.from) * eased;
				if (progress === 1) settle = undefined;
			} else if (lastFrame !== undefined) {
				const elapsed = Math.min(now - lastFrame, 50);
				position += (elapsed / orbitDuration) * count;
			}
			lastFrame = now;
			draw();
			continueOrbit();
		}

		function continueOrbit() {
			if (
				frame ||
				!inView ||
				document.hidden ||
				reducedMotion.matches ||
				keyboardFocus ||
				(hovering && !settle)
			)
				return;
			frame = requestAnimationFrame(tick);
		}

		function stopOrbit() {
			cancelAnimationFrame(frame);
			frame = 0;
			lastFrame = undefined;
		}

		function updatePlayback() {
			stopOrbit();
			continueOrbit();
		}

		const syncMotion = () => {
			stopOrbit();
			const animate = !reducedMotion.matches;
			scene.toggleAttribute("data-orbit", animate);
			if (animate) {
				track.scrollLeft = 0;
				const focused = cards.findIndex((card) =>
					card.matches(":focus-visible"),
				);
				keyboardFocus = focused !== -1;
				if (keyboardFocus) position = focused;
				draw();
			} else {
				hovering = false;
				settle = undefined;
			}
			continueOrbit();
		};

		function beginHover(event: PointerEvent) {
			if (
				reducedMotion.matches ||
				keyboardFocus ||
				hovering ||
				event.pointerType === "touch"
			)
				return;
			if (
				!(event.target instanceof Element) ||
				!event.target.closest(".university-ring-card[data-front]")
			)
				return;
			hovering = true;
			settle = {
				from: position,
				to: Math.round(position),
				startedAt: performance.now(),
			};
			continueOrbit();
		}

		function endHover() {
			if (!hovering) return;
			hovering = false;
			settle = undefined;
			lastFrame = undefined;
			continueOrbit();
		}

		function centerFocusedCard(event: FocusEvent) {
			const target = event.target;
			if (
				reducedMotion.matches ||
				!(target instanceof HTMLAnchorElement) ||
				!target.matches(":focus-visible")
			)
				return;
			const index = cards.indexOf(target);
			if (index === -1) return;
			keyboardFocus = true;
			hovering = false;
			settle = undefined;
			stopOrbit();
			position = index;
			draw();
		}

		function leaveKeyboardFocus() {
			if (!keyboardFocus) return;
			keyboardFocus = false;
			continueOrbit();
		}

		const observer = new IntersectionObserver(([entry]) => {
			inView = entry?.isIntersecting ?? false;
			updatePlayback();
		});
		observer.observe(scene);
		scene.addEventListener("pointerover", beginHover);
		scene.addEventListener("pointerleave", endHover);
		scene.addEventListener("focusin", centerFocusedCard);
		scene.addEventListener("focusout", leaveKeyboardFocus);
		reducedMotion.addEventListener("change", syncMotion);
		document.addEventListener("visibilitychange", updatePlayback);
		syncMotion();

		return () => {
			stopOrbit();
			observer.disconnect();
			scene.removeEventListener("pointerover", beginHover);
			scene.removeEventListener("pointerleave", endHover);
			scene.removeEventListener("focusin", centerFocusedCard);
			scene.removeEventListener("focusout", leaveKeyboardFocus);
			reducedMotion.removeEventListener("change", syncMotion);
			document.removeEventListener("visibilitychange", updatePlayback);
			scene.removeAttribute("data-orbit");
		};
	}, [sceneRef]);
}
