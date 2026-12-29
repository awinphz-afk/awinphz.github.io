export const SITE_TITLE = 'Awinphz';
export const SITE_DESCRIPTION =
	'High school student notebook on Computer Science, Linux, Cybersecurity, C++ competitive programming, and projects, aiming for VNU-HCM.';

export function withBase(path = '/'): string {
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	const clean = path.startsWith('/') ? path : `/${path}`;
	return `${base}${clean}` || '/';
}

export interface StudyPlatform {
	name: string;
	url: string;
	subKey: string;
	sub: string;
}

export interface StudyTopic {
	rank: number;
	key: string;
	label: string;
	src: string;
	href?: string;
}

export const PLATFORMS: StudyPlatform[] = [
	{ name: 'VNNO1 · ĐGNL V-ACT', url: 'https://vnno1.io.vn/', subKey: 'plat.vact', sub: 'Ôn ĐGNL V-ACT (VNU-HCM)' },
	{ name: 'MIT Hàn Thuyên', url: 'https://thithu.mithanthuyen.com/', subKey: 'plat.mithanthuyen', sub: 'Cổng thi thử trực tuyến' },
	{ name: 'MarisaOJ', url: 'https://marisaoj.com/problemset/1', subKey: 'plat.marisa', sub: 'Luyện tập Problemset 1' },
	{ name: 'VNOI Online Judge', url: 'https://oj.vnoi.info/', subKey: 'plat.vnoi', sub: 'Kho bài tập thuật toán VNOI' },
	{ name: 'Codeforces', url: 'https://codeforces.com/', subKey: 'plat.cf', sub: 'Lập trình thi đấu quốc tế' },
];

export const TOPICS: StudyTopic[] = [
	{ rank: 1, key: 'topic.cs', label: 'Khoa học máy tính', src: 'WIKI', href: 'https://en.wikipedia.org/wiki/Computer_science' },
	{ rank: 2, key: 'topic.linux', label: 'Linux', src: 'WIKI', href: 'https://en.wikipedia.org/wiki/Linux' },
	{ rank: 3, key: 'topic.sec', label: 'An toàn thông tin', src: 'WIKI', href: 'https://en.wikipedia.org/wiki/Computer_security' },
	{ rank: 4, key: 'topic.cp', label: 'Lập trình thi đấu', src: 'WIKI', href: 'https://en.wikipedia.org/wiki/Competitive_programming' },
	{ rank: 5, key: 'topic.cpp', label: 'Học C++', src: 'WIKI', href: 'https://en.wikipedia.org/wiki/C%2B%2B' },
	{ rank: 6, key: 'topic.algo', label: 'Thuật toán', src: 'VNOI', href: 'https://wiki.vnoi.info/roadmap/general-roadmap' },
	{ rank: 7, key: 'topic.projects', label: 'Làm dự án nhỏ', src: '—' },
];
