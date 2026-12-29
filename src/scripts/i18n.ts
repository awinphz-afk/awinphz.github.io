export type Lang = 'en' | 'vi';

const translations: Record<Lang, Record<string, string>> = {
	vi: {
		'nav.posts': 'BÀI VIẾT',
		'nav.about': 'GIỚI THIỆU',
		'welcome.title': 'Chào mừng bạn đến với Awinphz Blog!',
		'welcome.p3Prefix': 'Xem ',
		'welcome.p3PostsLink': 'danh sách bài viết',
		'welcome.p3Mid1': ', ',
		'welcome.p3AboutLink': 'Giới thiệu',
		'welcome.p3Mid2': ', hoặc ',
		'welcome.p3GhLink': 'GitHub',
		'tab.newsfeed': 'Newsfeed',
		'tab.resources': 'Tài liệu & Sách',
		'tab.music': 'Kho nhạc',
		'feed.emptyTitle': 'CHƯA CÓ BÀI VIẾT NÀO ĐƯỢC ĐĂNG',
		'feed.readMore': 'Đọc bài viết →',
		'feed.postedBy': 'đăng lúc',
		'res.updating': 'Đang cập nhật.',
		'res.open': 'Mở liên kết ↗',
		'music.updating': 'Tôi sẽ cập nhật trong tương lai.',
		'side.platformsTitle': 'Nền tảng học & làm bài',
		'side.topicsTitle': 'Chủ đề',
		'side.statusTitle': 'Sở thích',
		'hobby.cs': 'Khoa học máy tính',
		'hobby.cp': 'Giải thuật & lập trình C++',
		'hobby.linux': 'Linux',
		'hobby.sec': 'An toàn thông tin',
		'plat.vact': 'Ôn ĐGNL V-ACT (VNU-HCM)',
		'plat.mithanthuyen': 'Cổng thi thử trực tuyến',
		'plat.marisa': 'Luyện tập Problemset 1',
		'plat.vnoi': 'Kho bài tập thuật toán VNOI',
		'plat.cf': 'Lập trình thi đấu quốc tế',
		'topic.cs': 'Khoa học máy tính',
		'topic.linux': 'Linux',
		'topic.sec': 'An toàn thông tin',
		'topic.cp': 'Lập trình thi đấu',
		'topic.cpp': 'Học C++',
		'topic.algo': 'Thuật toán',
		'topic.projects': 'Làm dự án nhỏ',
		'archive.title': 'Danh sách bài viết',
		'archive.sub': 'Ghi chép học tập cấp 3 về C++, Linux, Cybersecurity và dự án cá nhân.',
		'archive.colCode': 'Mã',
		'archive.colTitle': 'Tiêu đề',
		'archive.colDesc': 'Mô tả',
		'archive.colDate': 'Ngày đăng',
		'archive.empty': 'Chưa có bài viết nào.',
		'post.back': '← Tất cả bài viết',
		'post.info': 'Thông tin bài viết',
		'post.author': 'Tác giả',
		'post.published': 'Ngày đăng',
		'post.updated': 'Cập nhật',
		'about.title': 'Hồ sơ: Awinphz',
		'about.intro':
			'Tôi là một học sinh đang học lớp 12. Tôi đang quan tâm và định hướng đến nhóm ngành Máy tính & Công nghệ thông tin, và đây là Blog cá nhân nơi để tôi chia sẻ.',
		'about.interestsTitle': 'Sở thích & Nguyện vọng',
		'about.backHome': 'Đã xem xong chưa nè? Quay lại trang chủ nha!!',
	},
	en: {
		'nav.posts': 'PROBLEMS / POSTS',
		'nav.about': 'ABOUT',
		'welcome.title': 'Welcome to Awinphz Blog!',
		'welcome.p3Prefix': 'Check out ',
		'welcome.p3PostsLink': 'all posts',
		'welcome.p3Mid1': ', ',
		'welcome.p3AboutLink': 'About',
		'welcome.p3Mid2': ', or ',
		'welcome.p3GhLink': 'GitHub',
		'tab.newsfeed': 'Newsfeed',
		'tab.resources': 'Resources & Books',
		'tab.music': 'Music Archives',
		'feed.emptyTitle': 'NO POSTS PUBLISHED YET',
		'feed.readMore': 'Read post →',
		'feed.postedBy': 'posted',
		'res.updating': 'Currently updating.',
		'res.open': 'Open link ↗',
		'music.updating': 'I will update this in the future.',
		'side.platformsTitle': 'Study & Practice Platforms',
		'side.topicsTitle': 'Topics',
		'side.statusTitle': 'Interests',
		'hobby.cs': 'Computer Science',
		'hobby.cp': 'Algorithms & C++ coding',
		'hobby.linux': 'Linux',
		'hobby.sec': 'Cybersecurity',
		'plat.vact': 'V-ACT Exam Prep (VNU-HCM)',
		'plat.mithanthuyen': 'Online Mock Exams',
		'plat.marisa': 'Problemset 1 Practice',
		'plat.vnoi': 'VNOI Algorithm Judge',
		'plat.cf': 'Competitive Programming',
		'topic.cs': 'Computer Science',
		'topic.linux': 'Linux',
		'topic.sec': 'Cybersecurity',
		'topic.cp': 'Competitive Programming',
		'topic.cpp': 'C++',
		'topic.algo': 'Algorithms',
		'topic.projects': 'Building Projects',
		'archive.title': 'All Posts',
		'archive.sub': 'High school study notes on C++, Linux, Cybersecurity, and side projects.',
		'archive.colCode': 'ID',
		'archive.colTitle': 'Title',
		'archive.colDesc': 'Summary',
		'archive.colDate': 'Published',
		'archive.empty': 'No posts yet.',
		'post.back': '← Back to all posts',
		'post.info': 'Entry Metadata',
		'post.author': 'Author',
		'post.published': 'Published',
		'post.updated': 'Updated',
		'about.title': 'Profile: Awinphz',
		'about.intro':
			'I am a 12th-grade student interested in and aiming toward Computer & Information Technology fields, and this is my personal blog where I share.',
		'about.interestsTitle': 'Interests & Aspirations',
		'about.backHome': 'Done viewing? Back to home!!',
	},
};

const STORAGE_KEY = 'awinphz-lang';

export function getCurrentLang(): Lang {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === 'en' || saved === 'vi') return saved;
	} catch {}
	return 'vi';
}

export function t(key: string): string {
	const lang = getCurrentLang();
	return translations[lang]?.[key] ?? translations.vi[key] ?? key;
}

export function applyLang(lang: Lang) {
	const dict = translations[lang] ?? translations.vi;
	document.documentElement.lang = lang;

	document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
		const key = el.dataset.i18n;
		if (key && dict[key]) el.textContent = dict[key];
	});

	document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-i18n-placeholder]').forEach((el) => {
		const key = el.dataset.i18nPlaceholder;
		if (key && dict[key]) el.placeholder = dict[key];
	});

	document.querySelectorAll<HTMLElement>('[data-lang-flag]').forEach((el) => {
		el.textContent = lang === 'vi' ? '🇻🇳 VI' : '🇬🇧 EN';
	});

	document.querySelectorAll<HTMLButtonElement>('[data-lang-toggle]').forEach((btn) => {
		btn.setAttribute('aria-label', lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt');
		btn.title = lang === 'vi' ? 'Tiếng Việt (nhấn để đổi English)' : 'English (click to switch to Tiếng Việt)';
	});

	window.dispatchEvent(new CustomEvent('awinphz:lang-changed'));
}

let boundClickHandler: ((e: Event) => void) | null = null;

export function initI18n() {
	let current = getCurrentLang();
	applyLang(current);

	const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-lang-toggle]'));
	if (boundClickHandler) {
		buttons.forEach((btn) => btn.removeEventListener('click', boundClickHandler!));
	}
	boundClickHandler = () => {
		current = getCurrentLang() === 'vi' ? 'en' : 'vi';
		try {
			localStorage.setItem(STORAGE_KEY, current);
		} catch {}
		applyLang(current);
	};
	buttons.forEach((btn) => btn.addEventListener('click', boundClickHandler!));
}
