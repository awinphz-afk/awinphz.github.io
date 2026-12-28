// # ponytail: native WebGL implementation of GhostCursor's FBM smoky trail + grain shader (avoids adding React + Three.js dependencies).

export interface GhostCursorOptions {
	color?: string;
	brightness?: number;
	trailLength?: number;
	inertia?: number;
	grainIntensity?: number;
	bloomStrength?: number;
	edgeIntensity?: number;
	fadeDelayMs?: number;
	fadeDurationMs?: number;
}

export interface TrailState {
	mouse: [number, number];
	velocity: [number, number];
	trail: Array<[number, number]>;
	head: number;
	opacity: number;
}

export function hexToRgb(hex: string): [number, number, number] {
	const clean = hex.replace('#', '').trim();
	const full =
		clean.length === 3
			? clean
					.split('')
					.map((c) => c + c)
					.join('')
			: clean;
	const num = Number.parseInt(full, 16);
	if (!Number.isFinite(num)) return [0.32, 0.66, 1.0];
	return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function createTrailState(trailLength: number): TrailState {
	const n = Math.max(1, Math.floor(trailLength));
	return {
		mouse: [0.5, 0.5],
		velocity: [0, 0],
		trail: Array.from({ length: n }, () => [0.5, 0.5]),
		head: 0,
		opacity: 0,
	};
}

export function stepTrailState(
	state: TrailState,
	target: [number, number],
	pointerActive: boolean,
	idleMs: number,
	inertia: number,
	fadeDelay: number,
	fadeDuration: number,
): void {
	if (pointerActive) {
		state.velocity[0] = target[0] - state.mouse[0];
		state.velocity[1] = target[1] - state.mouse[1];
		state.mouse[0] = target[0];
		state.mouse[1] = target[1];
		state.opacity = 1;
	} else {
		state.velocity[0] *= inertia;
		state.velocity[1] *= inertia;
		if (state.velocity[0] * state.velocity[0] + state.velocity[1] * state.velocity[1] > 1e-6) {
			state.mouse[0] += state.velocity[0];
			state.mouse[1] += state.velocity[1];
		}
		if (idleMs > fadeDelay) {
			const k = Math.min(1, (idleMs - fadeDelay) / Math.max(1, fadeDuration));
			state.opacity = Math.max(0, 1 - k);
		}
	}

	const n = state.trail.length;
	state.head = (state.head + 1) % n;
	state.trail[state.head][0] = state.mouse[0];
	state.trail[state.head][1] = state.mouse[1];
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}

export interface GhostCursorHandle {
	unmount: () => void;
	setBrightness: (brightness: number, bloomStrength?: number) => void;
}

export function mountGhostCursor(
	host: HTMLElement,
	opts: GhostCursorOptions = {},
): GhostCursorHandle {
	const noopHandle: GhostCursorHandle = { unmount: () => {}, setBrightness: () => {} };
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return noopHandle;
	}

	const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
	const maxTrail = Math.max(1, Math.min(32, Math.floor(opts.trailLength ?? 20)));
	const inertia = opts.inertia ?? 0.45;
	const grainIntensity = opts.grainIntensity ?? 0.04;
	const bloomBoost = 1 + (opts.bloomStrength ?? 0.35);
	const brightness = opts.brightness ?? 1.05;
	const edgeIntensity = opts.edgeIntensity ?? 0;
	const fadeDelay = opts.fadeDelayMs ?? (isTouch ? 500 : 800);
	const fadeDuration = opts.fadeDurationMs ?? (isTouch ? 1000 : 1400);
	const baseColor = hexToRgb(opts.color ?? '#52a8ff');

	const canvas = document.createElement('canvas');
	canvas.style.display = 'block';
	canvas.style.width = '100%';
	canvas.style.height = '100%';
	canvas.style.pointerEvents = 'none';
	host.appendChild(canvas);

	const gl = canvas.getContext('webgl', {
		alpha: true,
		antialias: !isTouch,
		depth: false,
		stencil: false,
		premultipliedAlpha: false,
		preserveDrawingBuffer: false,
	});
	if (!gl) {
		canvas.remove();
		return noopHandle;
	}

	const vsSource = `
		attribute vec2 aPos;
		void main() {
			gl_Position = vec4(aPos, 0.0, 1.0);
		}
	`;

	const fsSource = `
		precision mediump float;
		uniform float iTime;
		uniform vec2 iResolution;
		uniform vec2 iMouse;
		uniform vec2 iPrevMouse[${maxTrail}];
		uniform float iOpacity;
		uniform float iScale;
		uniform vec3 iBaseColor;
		uniform float iBrightness;
		uniform float iEdgeIntensity;
		uniform float iGrainIntensity;
		uniform float iBloomBoost;

		float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

		float noise(vec2 p) {
			vec2 i = floor(p), f = fract(p);
			f = f * f * (3.0 - 2.0 * f);
			return mix(
				mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), f.x),
				mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
				f.y
			);
		}

		float fbm(vec2 p) {
			float v = 0.0;
			float a = 0.5;
			mat2 m = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
			for (int i = 0; i < 4; i++) {
				v += a * noise(p);
				p = m * p * 2.0;
				a *= 0.5;
			}
			return v;
		}

		vec4 blob(vec2 p, vec2 mousePos, float intensity, float activity) {
			vec2 q = vec2(fbm(p * iScale + iTime * 0.1), fbm(p * iScale + vec2(5.2, 1.3) + iTime * 0.1));
			vec2 r = vec2(fbm(p * iScale + q * 1.5 + iTime * 0.15), fbm(p * iScale + q * 1.5 + vec2(8.3, 2.8) + iTime * 0.15));
			float smoke = fbm(p * iScale + r * 0.8);

			float radius = 0.26 + 0.15 * (1.0 / iScale);
			float d = length(p - mousePos);
			float distFactor = 1.0 - smoothstep(0.0, radius * max(0.05, activity), d);
			float halo = exp(-d * 6.5) * 0.14;
			float alpha = (pow(smoke, 2.5) * distFactor + halo * activity) * intensity;

			vec3 c1 = mix(iBaseColor, vec3(1.0), 0.10);
			vec3 c2 = mix(iBaseColor, vec3(0.78, 0.90, 1.0), 0.18);
			vec3 col = mix(c1, c2, sin(iTime * 0.5) * 0.5 + 0.5);
			return vec4(col * alpha * iBloomBoost, alpha);
		}

		void main() {
			float aspect = iResolution.x / max(1.0, iResolution.y);
			vec2 uv = (gl_FragCoord.xy / iResolution.xy * 2.0 - 1.0) * vec2(aspect, 1.0);
			vec2 mouse = (iMouse * 2.0 - 1.0) * vec2(aspect, 1.0);

			vec3 colorAcc = vec3(0.0);
			float alphaAcc = 0.0;

			vec4 headBlob = blob(uv, mouse, 0.62, iOpacity);
			colorAcc += headBlob.rgb;
			alphaAcc += headBlob.a;

			for (int i = 0; i < ${maxTrail}; i++) {
				vec2 pm = (iPrevMouse[i] * 2.0 - 1.0) * vec2(aspect, 1.0);
				float t = 1.0 - float(i) / float(${maxTrail});
				t = t * t;
				if (t > 0.02) {
					vec4 bt = blob(uv, pm, t * 0.30, iOpacity);
					colorAcc += bt.rgb;
					alphaAcc += bt.a;
				}
			}

			colorAcc *= iBrightness;
			vec2 uv01 = gl_FragCoord.xy / iResolution.xy;
			float edgeDist = min(min(uv01.x, 1.0 - uv01.x), min(uv01.y, 1.0 - uv01.y));
			float edgeMask = mix(1.0 - clamp(iEdgeIntensity, 0.0, 1.0), 1.0, clamp(edgeDist * 2.0, 0.0, 1.0));
			float grain = (hash(uv01 * 1000.0 + iTime) * 2.0 - 1.0) * iGrainIntensity;
			colorAcc += grain * colorAcc;

			float outAlpha = clamp(alphaAcc * iOpacity * edgeMask, 0.0, 0.72);
			gl_FragColor = vec4(clamp(colorAcc, 0.0, 1.0), outAlpha);
		}
	`;

	const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
	const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
	if (!vs || !fs) {
		canvas.remove();
		return noopHandle;
	}

	const program = gl.createProgram();
	if (!program) {
		canvas.remove();
		return noopHandle;
	}
	gl.attachShader(program, vs);
	gl.attachShader(program, fs);
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		canvas.remove();
		return noopHandle;
	}
	gl.useProgram(program);

	const buf = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, buf);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	const posLoc = gl.getAttribLocation(program, 'aPos');
	gl.enableVertexAttribArray(posLoc);
	gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

	const uTime = gl.getUniformLocation(program, 'iTime');
	const uRes = gl.getUniformLocation(program, 'iResolution');
	const uMouse = gl.getUniformLocation(program, 'iMouse');
	const uPrev = gl.getUniformLocation(program, 'iPrevMouse[0]');
	const uOpacity = gl.getUniformLocation(program, 'iOpacity');
	const uScale = gl.getUniformLocation(program, 'iScale');
	const uColor = gl.getUniformLocation(program, 'iBaseColor');
	const uBright = gl.getUniformLocation(program, 'iBrightness');
	const uEdge = gl.getUniformLocation(program, 'iEdgeIntensity');
	const uGrain = gl.getUniformLocation(program, 'iGrainIntensity');
	const uBloom = gl.getUniformLocation(program, 'iBloomBoost');

	gl.uniform3f(uColor, baseColor[0], baseColor[1], baseColor[2]);
	gl.uniform1f(uBright, brightness);
	gl.uniform1f(uEdge, edgeIntensity);
	gl.uniform1f(uGrain, grainIntensity);
	gl.uniform1f(uBloom, bloomBoost);
	gl.clearColor(0, 0, 0, 0);

	const state = createTrailState(maxTrail);
	const target: [number, number] = [0.5, 0.5];
	const flatTrail = new Float32Array(maxTrail * 2);
	let pointerActive = false;
	let lastMove = performance.now();
	let rafId: number | null = null;
	const startTime = performance.now();

	const resize = () => {
		const rect = host.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 0.75);
		const w = Math.max(1, Math.floor(rect.width * dpr));
		const h = Math.max(1, Math.floor(rect.height * dpr));
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		gl.viewport(0, 0, w, h);
		gl.uniform2f(uRes, w, h);
		const scale = Math.max(0.65, Math.min(1.8, Math.min(rect.width, rect.height) / 600));
		gl.uniform1f(uScale, scale);
	};

	resize();
	const ro = new ResizeObserver(resize);
	ro.observe(host);

	const renderFrame = () => {
		const now = performance.now();
		stepTrailState(state, target, pointerActive, now - lastMove, inertia, fadeDelay, fadeDuration);

		for (let i = 0; i < maxTrail; i++) {
			const idx = (state.head - i + maxTrail) % maxTrail;
			flatTrail[i * 2] = state.trail[idx][0];
			flatTrail[i * 2 + 1] = state.trail[idx][1];
		}

		gl.uniform1f(uTime, (now - startTime) / 1000);
		gl.uniform2f(uMouse, state.mouse[0], state.mouse[1]);
		gl.uniform2fv(uPrev, flatTrail);
		gl.uniform1f(uOpacity, state.opacity);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

		if (!pointerActive && state.opacity <= 0.002) {
			rafId = null;
			return;
		}
		rafId = requestAnimationFrame(renderFrame);
	};

	const ensureLoop = () => {
		if (rafId === null) rafId = requestAnimationFrame(renderFrame);
	};

	const onPointerMove = (e: PointerEvent) => {
		const rect = host.getBoundingClientRect();
		target[0] = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
		target[1] = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / Math.max(1, rect.height)));
		pointerActive = true;
		lastMove = performance.now();
		ensureLoop();
	};

	const onPointerLeave = () => {
		pointerActive = false;
		lastMove = performance.now();
		ensureLoop();
	};

	window.addEventListener('pointermove', onPointerMove, { passive: true });
	document.addEventListener('pointerleave', onPointerLeave, { passive: true });

	return {
		setBrightness(nextBrightness: number, nextBloom = 0.35) {
			gl.uniform1f(uBright, nextBrightness);
			gl.uniform1f(uBloom, 1 + nextBloom);
		},
		unmount() {
			if (rafId !== null) cancelAnimationFrame(rafId);
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('pointerleave', onPointerLeave);
			ro.disconnect();
			gl.deleteBuffer(buf);
			gl.deleteProgram(program);
			gl.deleteShader(vs);
			gl.deleteShader(fs);
			canvas.remove();
		},
	};
}
