export interface SpectrumBarSample {
	heightRatio: number;
	selected: boolean;
}

/** Compute normalized bar height (0..1) and whether bar is inside [bandStart, bandEnd]. */
export function computeSpectrumBar(
	index: number,
	total: number,
	timeSec: number,
	bandStart = 0.16,
	bandEnd = 0.44,
): SpectrumBarSample {
	const u = total > 1 ? index / (total - 1) : 0;
	const selected = u >= bandStart && u <= bandEnd;
	const envelope = Math.sin(u * Math.PI);
	const osc1 = 0.5 + 0.5 * Math.sin(u * 14.0 - timeSec * 2.1);
	const osc2 = 0.5 + 0.5 * Math.cos(u * 23.0 + timeSec * 1.45);
	const base = envelope * (0.25 + 0.52 * osc1 + 0.23 * osc2);
	const heightRatio = selected ? Math.min(0.96, Math.max(0.54, base * 1.25 + 0.24)) : Math.max(0.08, base * 0.72);
	return { heightRatio, selected };
}

export function formatBandHzRange(bandStart: number, bandEnd: number, timeSec: number): string {
	const toHz = (u: number) => Math.round(60 * Math.pow(70, Math.max(0, Math.min(1, u))));
	const jitter = Math.round(12 * Math.sin(timeSec * 1.1));
	const lo = Math.max(40, toHz(bandStart) + jitter);
	const hi = toHz(bandEnd) + jitter;
	const fmt = (hz: number) => (hz >= 1000 ? `${(hz / 1000).toFixed(2)} KHZ` : `${hz} HZ`);
	return `${fmt(lo)} — ${fmt(hi)}`;
}

function readThemeInk(): { mutedBar: string; markerStroke: string; fg: string } {
	const isLight = document.documentElement.dataset.theme === 'light';
	return isLight
		? { mutedBar: 'rgba(17, 17, 17, 0.18)', markerStroke: 'rgba(17, 17, 17, 0.42)', fg: '#111111' }
		: { mutedBar: 'rgba(255, 255, 255, 0.16)', markerStroke: 'rgba(255, 255, 255, 0.42)', fg: '#ffffff' };
}

function setupVisibleLoop(
	el: Element,
	draw: (timeSec: number) => void,
	reduceMotion: boolean,
): () => void {
	if (reduceMotion) {
		draw(0.4);
		return () => {};
	}

	let rafId: number | null = null;
	let visible = false;
	const start = performance.now();

	const tick = () => {
		if (!visible) {
			rafId = null;
			return;
		}
		draw((performance.now() - start) / 1000);
		rafId = requestAnimationFrame(tick);
	};

	const io = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				visible = entry.isIntersecting;
				if (visible && rafId === null) {
					rafId = requestAnimationFrame(tick);
				}
			}
		},
		{ threshold: 0.05 },
	);

	io.observe(el);
	return () => {
		visible = false;
		if (rafId !== null) cancelAnimationFrame(rafId);
		io.disconnect();
	};
}

function fitCanvas(canvas: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; w: number; h: number } | null {
	const rect = canvas.getBoundingClientRect();
	const w = Math.max(1, Math.floor(rect.width));
	const h = Math.max(1, Math.floor(rect.height));
	const dpr = Math.min(window.devicePixelRatio || 1, 2);
	const pw = Math.floor(w * dpr);
	const ph = Math.floor(h * dpr);
	if (canvas.width !== pw || canvas.height !== ph) {
		canvas.width = pw;
		canvas.height = ph;
	}
	const ctx = canvas.getContext('2d');
	if (!ctx) return null;
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	return { ctx, w, h };
}

export function mountTileCanvases(root: ParentNode = document): () => void {
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const canvases = Array.from(root.querySelectorAll<HTMLCanvasElement>('[data-tile-canvas]'));
	const cleanups: Array<() => void> = [];

	for (const canvas of canvases) {
		const kind = canvas.dataset.tileCanvas;

		const stop = setupVisibleLoop(
			canvas,
			(t) => {
				const fit = fitCanvas(canvas);
				if (!fit) return;
				const { ctx, w, h } = fit;
				const { fg, mutedBar } = readThemeInk();
				ctx.clearRect(0, 0, w, h);

				if (kind === 'waveform') {
					ctx.beginPath();
					ctx.strokeStyle = '#52a8ff';
					ctx.lineWidth = 1.5;
					for (let x = 0; x <= w; x += 2) {
						const u = x / w;
						const amp = Math.sin(u * Math.PI) * (h * 0.36);
						const y = h * 0.5 + Math.sin(u * 22 - t * 3.2) * amp;
						if (x === 0) ctx.moveTo(x, y);
						else ctx.lineTo(x, y);
					}
					ctx.stroke();
				} else if (kind === 'blocks') {
					const cols = 12;
					const rows = 2;
					const pad = 4;
					const bw = (w - pad * (cols - 1)) / cols;
					const bh = (h - 24 - pad) / rows;
					for (let r = 0; r < rows; r++) {
						for (let c = 0; c < cols; c++) {
							const phase = c * 0.55 + r * 1.4;
							const a = 0.14 + 0.72 * (0.5 + 0.5 * Math.sin(t * 2.4 + phase));
							ctx.fillStyle = c === 5 && r === 0 ? `rgba(82, 168, 255, ${a.toFixed(2)})` : mutedBar;
							ctx.globalAlpha = c === 5 && r === 0 ? 1 : a;
							ctx.fillRect(c * (bw + pad), 12 + r * (bh + pad), bw, bh);
						}
					}
					ctx.globalAlpha = 1;
				} else if (kind === 'lines') {
					const freqs = [1.4, 2.2, 3.1, 4.0];
					for (let i = 0; i < 4; i++) {
						ctx.beginPath();
						ctx.strokeStyle = i === 3 ? '#52a8ff' : fg;
						ctx.globalAlpha = 0.22 + i * 0.2;
						ctx.lineWidth = 1.25;
						const baseY = 14 + i * ((h - 28) / 3);
						for (let x = 0; x <= w; x += 3) {
							const u = x / w;
							const y = baseY + Math.sin(u * 10 + t * freqs[i] + i) * 4.5;
							if (x === 0) ctx.moveTo(x, y);
							else ctx.lineTo(x, y);
						}
						ctx.stroke();
					}
					ctx.globalAlpha = 1;
				} else if (kind === 'ring') {
					const cx = w * 0.5;
					const cy = h * 0.5;
					const rad = Math.min(w, h) * 0.34;
					ctx.strokeStyle = mutedBar;
					ctx.lineWidth = 1.2;
					ctx.beginPath();
					ctx.arc(cx, cy, rad, 0, Math.PI * 2);
					ctx.stroke();

					ctx.strokeStyle = '#52a8ff';
					ctx.lineWidth = 2;
					ctx.beginPath();
					const a0 = t * 1.8;
					ctx.arc(cx, cy, rad, a0, a0 + Math.PI * 0.65);
					ctx.stroke();

					ctx.fillStyle = '#52a8ff';
					ctx.beginPath();
					ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
					ctx.fill();
				}
			},
			reduceMotion,
		);
		cleanups.push(stop);
	}

	return () => cleanups.forEach((fn) => fn());
}

export function mountSpectrumCanvas(
	canvas: HTMLCanvasElement,
	hzEl: HTMLElement | null,
): () => void {
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const barCount = 72;
	const bandWidth = 0.28;
	let bandStart = 0.16;
	let targetBandStart = 0.16;
	let dragging = false;
	let grabOffset = bandWidth * 0.5;

	const clampStart = (v: number) => Math.max(0, Math.min(1 - bandWidth, v));

	const getNormX = (clientX: number) => {
		const rect = canvas.getBoundingClientRect();
		const padX = 16;
		const plotW = Math.max(10, rect.width - padX * 2);
		return Math.max(0, Math.min(1, (clientX - rect.left - padX) / plotW));
	};

	const onPointerDown = (e: PointerEvent) => {
		const u = getNormX(e.clientX);
		dragging = true;
		canvas.classList.add('is-dragging');
		canvas.setPointerCapture?.(e.pointerId);
		if (u >= bandStart && u <= bandStart + bandWidth) {
			grabOffset = u - bandStart;
		} else {
			grabOffset = bandWidth * 0.5;
			targetBandStart = clampStart(u - grabOffset);
			if (reduceMotion) bandStart = targetBandStart;
		}
	};

	const onPointerMove = (e: PointerEvent) => {
		if (!dragging) return;
		const u = getNormX(e.clientX);
		targetBandStart = clampStart(u - grabOffset);
		if (reduceMotion) {
			bandStart = targetBandStart;
			drawFrame(0.4);
		}
	};

	const onPointerUp = (e: PointerEvent) => {
		if (!dragging) return;
		dragging = false;
		canvas.classList.remove('is-dragging');
		canvas.releasePointerCapture?.(e.pointerId);
	};

	canvas.addEventListener('pointerdown', onPointerDown);
	canvas.addEventListener('pointermove', onPointerMove);
	canvas.addEventListener('pointerup', onPointerUp);
	canvas.addEventListener('pointercancel', onPointerUp);

	const drawFrame = (t: number) => {
		const fit = fitCanvas(canvas);
		if (!fit) return;
		const { ctx, w, h } = fit;
		const { mutedBar, markerStroke } = readThemeInk();
		ctx.clearRect(0, 0, w, h);

		if (!reduceMotion) {
			bandStart += (targetBandStart - bandStart) * 0.22;
		}
		const bandEnd = bandStart + bandWidth;

		const padX = 16;
		const padTop = 18;
		const padBottom = 42;
		const plotW = Math.max(10, w - padX * 2);
		const plotH = Math.max(20, h - padTop - padBottom);
		const step = plotW / barCount;
		const barW = Math.max(2, step * 0.56);

		let minSelX = Infinity;
		let maxSelX = -Infinity;

		for (let i = 0; i < barCount; i++) {
			const { heightRatio, selected } = computeSpectrumBar(i, barCount, t, bandStart, bandEnd);
			const bh = Math.max(4, heightRatio * plotH);
			const x = padX + i * step;
			const y = padTop + (plotH - bh);

			if (selected) {
				minSelX = Math.min(minSelX, x - 4);
				maxSelX = Math.max(maxSelX, x + barW + 4);
				ctx.fillStyle = '#52a8ff';
			} else {
				ctx.fillStyle = mutedBar;
			}
			ctx.fillRect(x, y, barW, bh);
		}

		if (Number.isFinite(minSelX) && Number.isFinite(maxSelX)) {
			ctx.strokeStyle = dragging ? '#52a8ff' : markerStroke;
			ctx.lineWidth = 1;
			ctx.strokeRect(minSelX, padTop - 4, maxSelX - minSelX, plotH + 8);

			// Subtle drag grips on left/right edges of marker box
			ctx.fillStyle = '#52a8ff';
			const gripY = padTop + plotH * 0.5 - 8;
			ctx.fillRect(minSelX - 1.5, gripY, 3, 16);
			ctx.fillRect(maxSelX - 1.5, gripY, 3, 16);
		}

		if (hzEl) {
			hzEl.textContent = formatBandHzRange(bandStart, bandEnd, t);
		}
	};

	const stopLoop = setupVisibleLoop(canvas, drawFrame, reduceMotion);
	return () => {
		stopLoop();
		canvas.removeEventListener('pointerdown', onPointerDown);
		canvas.removeEventListener('pointermove', onPointerMove);
		canvas.removeEventListener('pointerup', onPointerUp);
		canvas.removeEventListener('pointercancel', onPointerUp);
	};
}
