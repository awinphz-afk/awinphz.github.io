import fs from 'node:fs';
import path from 'node:path';
import type { CollectionEntry } from 'astro:content';
import { generateHashtags } from './hashtags.ts';

export interface UnifiedPost {
	id: string;
	kind: 'md' | 'txt';
	title: string;
	description: string;
	pubDate: Date;
	updatedDate?: Date;
	tags: string[];
	coverImageUrl?: string;
	bodyText: string;
	txtHtml?: string;
	mdEntry?: CollectionEntry<'blog'>;
}

const HEADER_KEY_RE = /^(title|date|pubDate|description|image)\s*:\s*(.+)$/i;
const MD_IMAGE_RE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
const BARE_IMAGE_RE = /^(https?:\/\/\S+|\/?\S+\.(?:png|jpe?g|webp|gif|svg))(?:\?[^\s]*)?$/i;

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

export function resolvePostImageUrl(rawSrc: string, baseUrl = '/'): string | null {
	const trimmed = rawSrc.trim().replace(/^\.\//, '');
	if (!trimmed) return null;
	if (/^(javascript|vbscript|data):/i.test(trimmed)) return null;
	if (/^https?:\/\//i.test(trimmed)) return trimmed;

	const cleanBase = baseUrl.replace(/\/$/, '');
	if (trimmed.startsWith('/')) {
		return `${cleanBase}${trimmed}`;
	}
	const underImages = trimmed.startsWith('images/') ? `/${trimmed}` : `/images/${trimmed}`;
	return `${cleanBase}${underImages}`;
}

export function renderTxtBodyHtml(body: string, baseUrl = '/'): string {
	const lines = body.replace(/\r\n?/g, '\n').split('\n');
	const blocks: string[] = [];
	let paraLines: string[] = [];

	const flushPara = () => {
		if (paraLines.length === 0) return;
		blocks.push(`<p>${paraLines.map(escapeHtml).join('<br />')}</p>`);
		paraLines = [];
	};

	for (const rawLine of lines) {
		const trimmed = rawLine.trim();
		if (!trimmed) {
			flushPara();
			continue;
		}

		const mdMatch = MD_IMAGE_RE.exec(trimmed);
		if (mdMatch) {
			const resolved = resolvePostImageUrl(mdMatch[2], baseUrl);
			if (resolved) {
				flushPara();
				const alt = escapeHtml(mdMatch[1] || 'image');
				blocks.push(
					`<figure class="vnoj-txt-fig"><img src="${escapeHtml(resolved)}" alt="${alt}" loading="lazy" />${mdMatch[1] ? `<figcaption>${alt}</figcaption>` : ''}</figure>`,
				);
				continue;
			}
		}

		if (BARE_IMAGE_RE.test(trimmed)) {
			const resolved = resolvePostImageUrl(trimmed, baseUrl);
			if (resolved) {
				flushPara();
				blocks.push(
					`<figure class="vnoj-txt-fig"><img src="${escapeHtml(resolved)}" alt="image" loading="lazy" /></figure>`,
				);
				continue;
			}
		}

		paraLines.push(rawLine);
	}

	flushPara();
	return blocks.join('\n');
}

export function parseTxtContent(
	slug: string,
	rawText: string,
	fallbackDate: Date,
	baseUrl = '/',
): UnifiedPost {
	const lines = rawText.replace(/\r\n?/g, '\n').split('\n');
	const meta: Record<string, string> = {};
	let bodyStart = 0;

	// Parse optional `key: value` header lines before the first blank or body line.
	while (bodyStart < lines.length) {
		const line = lines[bodyStart].trim();
		if (!line) {
			bodyStart++;
			break;
		}
		const match = HEADER_KEY_RE.exec(line);
		if (!match) break;
		meta[match[1].toLowerCase()] = match[2].trim();
		bodyStart++;
	}

	let remaining = lines.slice(bodyStart);
	let title = meta.title ?? '';

	if (!title) {
		const firstNonEmpty = remaining.findIndex((l) => l.trim().length > 0);
		if (firstNonEmpty >= 0) {
			title = remaining[firstNonEmpty].trim();
			remaining = remaining.slice(firstNonEmpty + 1);
		} else {
			title = slug;
		}
	}

	const bodyText = remaining.join('\n').trim();
	const parsedDate = meta.date || meta.pubdate ? new Date(meta.date || meta.pubdate) : fallbackDate;
	const pubDate = Number.isNaN(parsedDate.valueOf()) ? fallbackDate : parsedDate;

	const firstTextLine =
		remaining.find((l) => {
			const t = l.trim();
			return t.length > 0 && !MD_IMAGE_RE.test(t) && !BARE_IMAGE_RE.test(t);
		}) ?? '';
	const description = (meta.description ?? firstTextLine).slice(0, 160);
	const coverImageUrl = meta.image ? (resolvePostImageUrl(meta.image, baseUrl) ?? undefined) : undefined;

	return {
		id: slug,
		kind: 'txt',
		title,
		description,
		pubDate,
		tags: generateHashtags(title, description, bodyText),
		coverImageUrl,
		bodyText,
		txtHtml: renderTxtBodyHtml(bodyText, baseUrl),
	};
}

export function loadTxtPosts(dirPath: string, baseUrl = '/'): UnifiedPost[] {
	if (!fs.existsSync(dirPath)) return [];
	const entries = fs.readdirSync(dirPath, { withFileTypes: true });
	const posts: UnifiedPost[] = [];

	for (const entry of entries) {
		if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.txt')) continue;
		const fullPath = path.join(dirPath, entry.name);
		const raw = fs.readFileSync(fullPath, 'utf8');
		const stat = fs.statSync(fullPath);
		const slug = entry.name.replace(/\.txt$/i, '');
		posts.push(parseTxtContent(slug, raw, stat.mtime, baseUrl));
	}

	return posts;
}

export function mergeBlogPosts(
	mdEntries: CollectionEntry<'blog'>[],
	txtPosts: UnifiedPost[],
	blogDir?: string,
): UnifiedPost[] {
	const mappedMd: UnifiedPost[] = mdEntries.map((entry) => {
		const rawBody = (entry.body ?? '').trim();
		const lines = rawBody.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
		const title = entry.data.title ?? lines[0] ?? entry.id;
		const description = entry.data.description ?? (lines.length > 1 ? lines[1].slice(0, 160) : '');

		let fallbackDate = new Date();
		if (!entry.data.pubDate && blogDir) {
			for (const ext of ['.md', '.mdx']) {
				const candidate = path.join(blogDir, `${entry.id}${ext}`);
				if (fs.existsSync(candidate)) {
					fallbackDate = fs.statSync(candidate).mtime;
					break;
				}
			}
		}

		return {
			id: entry.id,
			kind: 'md',
			title,
			description,
			pubDate: entry.data.pubDate ?? fallbackDate,
			updatedDate: entry.data.updatedDate,
			tags: generateHashtags(title, description, rawBody),
			bodyText: rawBody,
			mdEntry: entry,
		};
	});

	return [...mappedMd, ...txtPosts].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
}
