import { mountSpectrumCanvas, mountTileCanvases } from './liveCanvases';

export function clamp01(v: number): number {
	return Math.max(0, Math.min(1, v));
}

/** Normalized 0..1 progress as an element crosses from viewport entry to exit. */
export function computeScrollProgress(
	rectTop: number,
	rectHeight: number,
	viewportHeight: number,
): number {
	const span = Math.max(1, viewportHeight + rectHeight * 0.5);
	return clamp01((viewportHeight - rectTop) / span);
}

/** Normalized 0..1 progress for hero exit scrub as page scrolls down from y=0. */
export function computeHeroExit(scrollY: number, heroHeight: number): number {
	return clamp01(scrollY / Math.max(1, heroHeight * 0.85));
}

/** Cumulative active index 0..count-1 advancing with progress. */
export function computeCumulativeIndex(progress: number, count: number): number {
	if (count <= 0) return -1;
	return Math.min(count - 1, Math.floor(clamp01(progress) * count));
}

/** Split element plain text into per-word inline-block spans on a 38ms incremental stagger. */
export function splitElementWords(el: HTMLElement): void {
	const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
	if (!text) return;

	const words = text.split(' ');
	el.replaceChildren();
	words.forEach((word, i) => {
		const outer = document.createElement('span');
		outer.className = 'word-wrap';

		const inner = document.createElement('span');
		inner.className = 'word-atom';
		inner.style.setProperty('--wd', `${i * 38}ms`);
		inner.textContent = word;

		outer.appendChild(inner);
		el.appendChild(outer);
		if (i < words.length - 1) {
			el.appendChild(document.createTextNode(' '));
		}
	});
}

export function initChoreography(): () => void {
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const splitTargets = Array.from(document.querySelectorAll<HTMLElement>('[data-split-words]'));
	const revTargets = Array.from(document.querySelectorAll<HTMLElement>('[data-rev]'));

	const runWordSplits = () => {
		if (reduceMotion) return;
		splitTargets.forEach((el) => splitElementWords(el));
	};

	runWordSplits();
	window.addEventListener('awinphz:lang-changed', runWordSplits);

	const stopTiles = mountTileCanvases(document);
	const spectrumCanvas = document.querySelector<HTMLCanvasElement>('[data-spectrum-canvas]');
	const spectrumHz = document.querySelector<HTMLElement>('[data-spectrum-hz]');
	const stopSpectrum = spectrumCanvas ? mountSpectrumCanvas(spectrumCanvas, spectrumHz) : () => {};

	if (reduceMotion) {
		document.documentElement.style.setProperty('--scroll-p', '0');
		revTargets.forEach((el) => el.classList.add('is-in'));
		splitTargets.forEach((el) => el.classList.add('is-in'));
		document.querySelectorAll<HTMLElement>('[data-clip-reveal]').forEach((el) => {
			el.style.setProperty('--p', '1');
		});
		return () => {
			stopTiles();
			stopSpectrum();
			window.removeEventListener('awinphz:lang-changed', runWordSplits);
		};
	}

	// Assign incremental --d delay per sibling group
	revTargets.forEach((el, idx) => {
		if (!el.style.getPropertyValue('--d')) {
			const localIdx = el.dataset.revIdx ? Number(el.dataset.revIdx) : idx % 8;
			el.style.setProperty('--d', `${localIdx * 55}ms`);
		}
	});

	// One IntersectionObserver at threshold 0.16 with -8% bottom root margin
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-in');
					observer.unobserve(entry.target);
				}
			}
		},
		{ threshold: 0.16, rootMargin: '0px 0px -8% 0px' },
	);

	splitTargets.forEach((el) => observer.observe(el));
	revTargets.forEach((el) => observer.observe(el));

	// One rAF-throttled scroll handler writing CSS custom properties
	const heroEl = document.querySelector<HTMLElement>('[data-hero-stage]');
	const clipEls = Array.from(document.querySelectorAll<HTMLElement>('[data-clip-reveal]'));
	const cumList = document.querySelector<HTMLElement>('[data-cum-list]');
	const cumRows = cumList ? Array.from(cumList.querySelectorAll<HTMLElement>('[data-cum-row]')) : [];
	let lastCumIdx = -1;
	let rafPending = false;

	const updateScrollVars = () => {
		rafPending = false;
		const vh = window.innerHeight || 1;
		const docScrollMax = Math.max(1, document.documentElement.scrollHeight - vh);
		const scrollP = clamp01(window.scrollY / docScrollMax);
		document.documentElement.style.setProperty('--scroll-p', scrollP.toFixed(4));

		if (heroEl) {
			const heroP = computeHeroExit(window.scrollY, heroEl.offsetHeight || vh);
			heroEl.style.setProperty('--hero-p', heroP.toFixed(4));
		}

		for (const el of clipEls) {
			const rect = el.getBoundingClientRect();
			const p = computeScrollProgress(rect.top, rect.height, vh);
			// Complete bottom-up reveal cleanly as card enters lower-middle viewport
			const reveal = clamp01(p * 2.0);
			el.style.setProperty('--p', reveal.toFixed(4));
		}

		if (cumList && cumRows.length > 0) {
			const rect = cumList.getBoundingClientRect();
			const p = computeScrollProgress(rect.top, rect.height, vh);
			const activeIdx = computeCumulativeIndex(p * 1.35, cumRows.length);
			if (activeIdx !== lastCumIdx) {
				lastCumIdx = activeIdx;
				cumRows.forEach((row, idx) => {
					row.classList.toggle('is-lit', idx <= activeIdx);
				});
			}
		}
	};

	const onScroll = () => {
		if (!rafPending) {
			rafPending = true;
			requestAnimationFrame(updateScrollVars);
		}
	};

	updateScrollVars();
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll, { passive: true });

	return () => {
		stopTiles();
		stopSpectrum();
		observer.disconnect();
		window.removeEventListener('awinphz:lang-changed', runWordSplits);
		window.removeEventListener('scroll', onScroll);
		window.removeEventListener('resize', onScroll);
	};
}
