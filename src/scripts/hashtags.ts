// # ponytail: rule-based inline #tag + keyword extractor; upgrade to taxonomy/ML tagging if content topics diversify widely.

const TOPIC_RULES: ReadonlyArray<{ pattern: RegExp; tag: string }> = [
	{ pattern: /(?:^|[\s(,])(c\+\+|cpp|g\+\+|stl)(?:$|[\s).,!?:;])/i, tag: '#cpp' },
	{
		pattern:
			/\b(dp|bitmask|segment\s*tree|graph|bfs|dfs|dijkstra|algo|algorithms?|thuat\s*toan|lap\s*trinh\s*thi\s*dau|competitive|vnoi|codeforces|marisaoj)\b/i,
		tag: '#algorithms',
	},
	{ pattern: /\b(linux|ubuntu|arch|bash|shell|terminal|cli|kernel|vim|neovim)\b/i, tag: '#linux' },
	{
		pattern:
			/\b(cybersecurity|cyber\s*security|security|an\s*toan\s*thong\s*tin|ctf|pwn|reverse|crypto|exploit|wireshark)\b/i,
		tag: '#cybersecurity',
	},
	{
		pattern:
			/\b(web|website|internet|blog|astro|html|css|javascript|typescript|github|release|project|du\s*an)\b/i,
		tag: '#web',
	},
	{ pattern: /\b(vnu|vnu-hcm|v-act|dgnl|study|hoc\s*tap|on\s*thi|lop\s*12|math|toan\s*hoc|mon\s*toan)\b/i, tag: '#study' },
];

const INLINE_HASHTAG_RE = /(?:^|[\s(])#([a-zA-Z0-9_-]{2,24})/g;

function normalizeText(input: string): string {
	return input
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D');
}

/** Generate deduplicated hashtags from inline #tags and topic keywords in post text. */
export function generateHashtags(title: string, description = '', body = '', maxTags = 5): string[] {
	const raw = `${title}\n${description}\n${body}`;
	const normalized = normalizeText(raw);
	const tags: string[] = [];

	const addTag = (tag: string) => {
		const clean = tag.startsWith('#') ? tag.toLowerCase() : `#${tag.toLowerCase()}`;
		if (!tags.includes(clean) && tags.length < maxTags) {
			tags.push(clean);
		}
	};

	for (const match of normalized.matchAll(INLINE_HASHTAG_RE)) {
		addTag(match[1]);
	}

	for (const rule of TOPIC_RULES) {
		if (rule.pattern.test(normalized)) {
			addTag(rule.tag);
		}
	}

	if (tags.length === 0) {
		addTag('#blog');
	}

	return tags;
}
