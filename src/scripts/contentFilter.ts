// # ponytail: client-side keyword + pixel/audio heuristic screen; upgrade to server-side ML moderation (e.g. Hive/NSFWJS API) if public multi-user uploads are added.

export interface ScreenResult {
	ok: boolean;
	reasonKey?: string;
}

const BLOCKED_NSFW_PATTERN =
	/\b(18\+|nsfw|porn|xxx|hentai|nude|naked|boobs|tits|pussy|dick|cock|sex|erotic|jav|onlyfans|fetish|bdsm|stripper|khieu\s*dam|doi\s*truy|anh\s*nong|khoa\s*than|18\s*cong)\b/i;

const BLOCKED_HORROR_PATTERN =
	/\b(gore|snuff|beheading|bloodbath|jumpscare|jump\s*scare|screamer|murder|suicide|self\s*harm|corpse|slaughter|kinh\s*di|ma\s*quy|xac\s*chet|tu\s*tu|mau\s*me|cat\s*tay|giet\s*nguoi|am\s*anh)\b/i;

const BLOCKED_AUDIO_PATTERN =
	/\b(earrape|ear\s*rape|screamer|noise\s*torture|harsh\s*noise|screech|am\s*thanh\s*kho\s*nghe|tieng\s*thet|choi\s*tai)\b/i;

function normalizeForMatch(input: string): string {
	return input
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D')
		.replace(/[_-]+/g, ' ');
}

/** Screen text, filenames, or URLs against 18+, horror/gore, and harsh-audio terms. */
export function screenText(input: string): ScreenResult {
	const normalized = normalizeForMatch(input);
	if (BLOCKED_NSFW_PATTERN.test(normalized)) {
		return { ok: false, reasonKey: 'filter.nsfw' };
	}
	if (BLOCKED_HORROR_PATTERN.test(normalized)) {
		return { ok: false, reasonKey: 'filter.horror' };
	}
	if (BLOCKED_AUDIO_PATTERN.test(normalized)) {
		return { ok: false, reasonKey: 'filter.audioText' };
	}
	return { ok: true };
}

/** Heuristic pixel screen on RGBA buffer for heavy skin exposure (18+) or blood/gore dominance. */
export function screenImagePixels(data: Uint8ClampedArray): ScreenResult {
	const totalPixels = Math.floor(data.length / 4);
	if (totalPixels === 0) return { ok: true };

	let skinCount = 0;
	let bloodCount = 0;
	let darkCount = 0;

	for (let i = 0; i < data.length; i += 4) {
		const r = data[i];
		const g = data[i + 1];
		const b = data[i + 2];
		const max = Math.max(r, g, b);
		const min = Math.min(r, g, b);

		if (
			r > 95 &&
			g > 40 &&
			b > 20 &&
			max - min > 15 &&
			Math.abs(r - g) > 15 &&
			r > g &&
			r > b
		) {
			skinCount++;
		}

		if (r > 130 && g < 55 && b < 55 && r - g > 75) {
			bloodCount++;
		}

		if (max < 28) {
			darkCount++;
		}
	}

	const skinRatio = skinCount / totalPixels;
	const bloodRatio = bloodCount / totalPixels;
	const darkRatio = darkCount / totalPixels;

	if (skinRatio > 0.52) {
		return { ok: false, reasonKey: 'filter.nsfwPixel' };
	}
	if (bloodRatio > 0.25 || (bloodRatio > 0.12 && darkRatio > 0.55)) {
		return { ok: false, reasonKey: 'filter.horrorPixel' };
	}
	return { ok: true };
}

/** Screen decoded mono PCM samples for clipping, excessive loudness, or harsh high-frequency screeching. */
export function screenAudioSamples(samples: Float32Array): ScreenResult {
	if (samples.length < 2) return { ok: true };

	let sumSq = 0;
	let clipped = 0;
	let zeroCrossings = 0;
	let prev = samples[0];

	for (let i = 0; i < samples.length; i++) {
		const s = samples[i];
		const abs = Math.abs(s);
		sumSq += s * s;
		if (abs >= 0.98) clipped++;
		if (i > 0 && ((prev >= 0 && s < 0) || (prev < 0 && s >= 0))) {
			zeroCrossings++;
		}
		prev = s;
	}

	const rms = Math.sqrt(sumSq / samples.length);
	const clipRatio = clipped / samples.length;
	const zcr = zeroCrossings / samples.length;

	if (clipRatio > 0.08 || rms > 0.55 || zcr > 0.42) {
		return { ok: false, reasonKey: 'filter.audioHarsh' };
	}
	return { ok: true };
}

export function validateMediaUrl(url: string): ScreenResult {
	const trimmed = url.trim();
	if (!trimmed) return { ok: true };
	try {
		const parsed = new URL(trimmed);
		if (!['http:', 'https:'].includes(parsed.protocol)) {
			return { ok: false, reasonKey: 'filter.badUrl' };
		}
	} catch {
		return { ok: false, reasonKey: 'filter.badUrl' };
	}
	return screenText(trimmed);
}

async function analyzeImageElement(src: string): Promise<ScreenResult> {
	const img = new Image();
	img.crossOrigin = 'anonymous';
	await new Promise<void>((resolve, reject) => {
		img.onload = () => resolve();
		img.onerror = () => reject(new Error('Image load failed'));
		img.src = src;
	});

	const canvas = document.createElement('canvas');
	canvas.width = 64;
	canvas.height = 64;
	const ctx = canvas.getContext('2d');
	if (!ctx) return { ok: true };
	ctx.drawImage(img, 0, 0, 64, 64);
	return screenImagePixels(ctx.getImageData(0, 0, 64, 64).data);
}

async function analyzeVideoFile(src: string): Promise<ScreenResult> {
	const video = document.createElement('video');
	video.muted = true;
	video.playsInline = true;
	video.preload = 'metadata';

	await new Promise<void>((resolve, reject) => {
		video.onloadeddata = () => resolve();
		video.onerror = () => reject(new Error('Video load failed'));
		video.src = src;
	});

	const targetTime = Number.isFinite(video.duration) && video.duration > 0 ? video.duration * 0.25 : 0;
	if (targetTime > 0) {
		video.currentTime = targetTime;
		await new Promise<void>((resolve) => {
			video.onseeked = () => resolve();
			setTimeout(resolve, 600);
		});
	}

	const canvas = document.createElement('canvas');
	canvas.width = 64;
	canvas.height = 64;
	const ctx = canvas.getContext('2d');
	if (!ctx) return { ok: true };
	ctx.drawImage(video, 0, 0, 64, 64);
	return screenImagePixels(ctx.getImageData(0, 0, 64, 64).data);
}

async function analyzeAudioFile(file: File): Promise<ScreenResult> {
	const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
	if (!AudioCtx) return { ok: true };

	const ctx = new AudioCtx();
	try {
		const buf = await file.arrayBuffer();
		const decoded = await ctx.decodeAudioData(buf.slice(0));
		const channel = decoded.getChannelData(0);
		// Sample up to first ~30 seconds for fast screening
		const limit = Math.min(channel.length, decoded.sampleRate * 30);
		return screenAudioSamples(channel.subarray(0, limit));
	} catch {
		return { ok: true };
	} finally {
		await ctx.close().catch(() => {});
	}
}

export async function validateMediaFile(
	file: File,
	kind: 'image' | 'video' | 'audio',
): Promise<ScreenResult> {
	const nameCheck = screenText(file.name);
	if (!nameCheck.ok) return nameCheck;

	const objUrl = URL.createObjectURL(file);
	try {
		if (kind === 'image') return await analyzeImageElement(objUrl);
		if (kind === 'video') return await analyzeVideoFile(objUrl);
		return await analyzeAudioFile(file);
	} finally {
		URL.revokeObjectURL(objUrl);
	}
}
