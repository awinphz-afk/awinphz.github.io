export type Lang = 'en' | 'vi';

const translations: Record<Lang, Record<string, string>> = {
	en: {
		'nav.home': 'Home',
		'nav.journal': 'Journal',
		'nav.traces': 'Music archives',
		'nav.achievements': 'Achievements',
		'nav.about': 'About',
		'cta.donate': 'Donate me a coffee',
		'menu.close': 'CLOSE [X]',
		'hero.title': 'Where I share about Linux, Computer Science, Cybersecurity, Coding',
		'hero.cta': 'Read the journal',
		'hero.secondary': 'Take a look around!',
		'stream.heading': 'Music Archives',
		'music.placeholder': 'I will update this in the future.',
		'bento.heading': 'Platforms Where I Study & Practice',
		'bento.c1.title': 'V-ACT & Competitive Coding',
		'bento.c2.title': 'Weekly Study Focus',
		'bento.c3.title': 'GitHub Profile & Code',
		'bento.gh': 'VIEW PROFILE ↗',
		'bento.leg1': 'IN PROGRESS',
		'bento.leg2': 'DONE',
		'bento.leg3': 'REVIEW',
		'metrics.learning': 'Currently learning',
		'metrics.m4': 'Aspiration: VNU-HCM (Computer Science / Cybersecurity)',
		'achievements.heading': 'Achievements',
		'band.interestsEyebrow': '01 · INTERESTS & GOAL',
		'band.platformsEyebrow': '02 · PLATFORMS',
		'band.resourcesEyebrow': '03 · RESOURCES & BOOKS',
		'band.writingEyebrow': '04 · WRITING',
		'band.musicEyebrow': '05 · MUSIC ARCHIVES',
		'band.achievementsEyebrow': '06 · ACHIEVEMENTS',
		'res.heading': 'Recommended Textbooks & Books',
		'res.updating': 'Currently updating.',
		'interests.heading': 'Interests & Aspirations',
		'tile.t1': 'Computer Science',
		'tile.t2': 'Linux & Shell',
		'tile.t3': 'Cybersecurity',
		'tile.t4': 'Target VNU-HCM',
		'interests.i1': 'Computer Science',
		'interests.i2': 'Linux',
		'interests.i3': 'Cybersecurity',
		'interests.i4': 'Competitive Programming',
		'interests.i5': 'C++',
		'interests.i7': 'Building Projects',
		'interests.algo': 'Algorithms',
		'interests.i8': 'Goal: VNU-HCM',
		'journal.heading': 'Latest Writing',
		'journal.all': 'VIEW ALL ENTRIES ↗',
		'journal.read': 'READ ↗',
		'studio.create': 'Create post',
		'studio.empty': 'No posts yet.',
		'studio.emptyOwner': 'No posts yet. Click "Create post" to add your first note with images, video, or music.',
		'studio.ownerBadge': 'OWNER MODE',
		'studio.lock': 'LOCK',
		'studio.ownerPrompt': 'Enter owner passcode to unlock post editor:',
		'studio.wrongPass': 'Incorrect passcode.',
		'studio.modalTitle': 'New Blog Post',
		'studio.close': 'CLOSE [X]',
		'studio.titleLabel': 'Title',
		'studio.titlePh': 'e.g. How I solved DP Bitmask in C++',
		'studio.descLabel': 'Short description',
		'studio.descPh': 'Brief summary of what you learned...',
		'studio.bodyLabel': 'Content',
		'studio.bodyPh': 'Write your study log, Linux notes, or project update...',
		'studio.mediaLabel': 'Media attachments (18+, horror/gore & harsh audio blocked)',
		'studio.addImage': '+ Image',
		'studio.addVideo': '+ Video',
		'studio.addAudio': '+ Music / Audio',
		'studio.urlPh': 'Or paste safe https:// media URL (image / video / audio)',
		'studio.addUrl': 'Attach URL',
		'studio.publish': 'Publish post',
		'studio.downloadMd': 'Download .md',
		'studio.delete': 'DELETE',
		'studio.safeReady': 'SAFE FILTER ACTIVE',
		'studio.missingTitle': 'Please enter a post title.',
		'studio.quotaErr': 'File too large for browser storage (max ~3MB per post). Use smaller files or an HTTPS URL.',
		'filter.nsfw': 'Blocked: 18+ / NSFW content is not allowed.',
		'filter.nsfwPixel': 'Blocked: Image flagged by 18+ visual safety check.',
		'filter.horror': 'Blocked: Horror / gore content is not allowed.',
		'filter.horrorPixel': 'Blocked: Visual flagged by gore/horror safety check.',
		'filter.audioText': 'Blocked: Disturbing / screamer audio is not allowed.',
		'filter.audioHarsh': 'Blocked: Harsh, clipping, or screeching audio detected.',
		'filter.badUrl': 'Blocked: Please use a valid http(s) media URL.',
		'archive.title': 'Personal Journal & Study Notes',
		'archive.sub':
			'Notes from my high school journey: C++, Linux, Cybersecurity, and side projects.',
		'archive.open': 'OPEN LOG ↗',
		'post.back': '← ALL ENTRIES',
		'fx.on': 'CURSOR: ON',
		'fx.off': 'CURSOR: OFF',
		'fx.low': 'GLOW: SOFT',
		'fx.med': 'GLOW: MED',
		'fx.high': 'GLOW: BRIGHT',
		'theme.dark': 'DARK',
		'theme.light': 'LIGHT',
		'footer.note': 'STUDENT CS NOTEBOOK · ROAD TO VNU-HCM',
		'footer.archive': 'ARCHIVE',
		'footer.about': 'ABOUT',
		'about.p1':
			"Hi, I'm Awinphz — a high school student who loves Linux, Competitive Programming in C++, and building small projects, with a dream of studying Computer Science or Cybersecurity.",
		'about.p2':
			"Right now I'm studying hard for my biggest aspiration: getting into VNU-HCM, while documenting what I learn along the way.",
		'about.interestsTitle': 'Interests & Aspirations',
		'about.donateTitle': 'Donate me a coffee',
		'about.donateBody':
			'If my study notes or project logs were helpful or relatable to your own journey, feel free to buy me a coffee or connect via RSS and GitHub.',
	},
	vi: {
		'nav.home': 'Trang chủ',
		'nav.journal': 'Bài viết',
		'nav.traces': 'Kho nhạc',
		'nav.achievements': 'Thành tựu',
		'nav.about': 'Giới thiệu',
		'cta.donate': 'Donate me a coffee',
		'menu.close': 'ĐÓNG [X]',
		'hero.title': 'Nơi tôi chia sẻ về Linux, Computer Science, Cybersecurity, Coding',
		'hero.cta': 'Đọc bài viết',
		'hero.secondary': 'Hãy tham quan!',
		'stream.heading': 'Kho Lưu Trữ Nhạc',
		'music.placeholder': 'Tôi sẽ cập nhật trong tương lai.',
		'bento.heading': 'Các nền tảng mà tôi học & làm bài',
		'bento.c1.title': 'Ôn ĐGNL V-ACT & Luyện Code',
		'bento.c2.title': 'Phân Bổ Thời Gian Học',
		'bento.c3.title': 'GitHub & Code C++',
		'bento.gh': 'XEM GITHUB ↗',
		'bento.leg1': 'ĐANG HỌC',
		'bento.leg2': 'HOÀN THÀNH',
		'bento.leg3': 'ÔN LẠI',
		'metrics.learning': 'Đang học tập',
		'metrics.m4': 'Nguyện vọng: VNU-HCM (Khoa học máy tính / Cybersecurity)',
		'achievements.heading': 'Thành tựu',
		'band.interestsEyebrow': '01 · SỞ THÍCH & NGUYỆN VỌNG',
		'band.platformsEyebrow': '02 · NỀN TẢNG',
		'band.resourcesEyebrow': '03 · TÀI LIỆU & SÁCH',
		'band.writingEyebrow': '04 · BÀI VIẾT',
		'band.musicEyebrow': '05 · KHO NHẠC',
		'band.achievementsEyebrow': '06 · THÀNH TỰU',
		'res.heading': 'Tài Liệu, Giáo Trình & Sách Khuyên Dùng',
		'res.updating': 'Đang cập nhật.',
		'interests.heading': 'Sở Thích & Nguyện Vọng',
		'tile.t1': 'Khoa học máy tính',
		'tile.t2': 'Linux & Shell',
		'tile.t3': 'Cybersecurity',
		'tile.t4': 'Mục tiêu VNU-HCM',
		'interests.i1': 'Khoa học máy tính',
		'interests.i2': 'Linux',
		'interests.i3': 'Cybersecurity',
		'interests.i4': 'Lập trình thi đấu',
		'interests.i5': 'Học C++',
		'interests.i7': 'Học làm dự án',
		'interests.algo': 'Thuật toán',
		'interests.i8': 'Đậu VNU-HCM',
		'journal.heading': 'Bài Viết Mới Nhất',
		'journal.all': 'XEM TẤT CẢ ↗',
		'journal.read': 'ĐỌC ↗',
		'studio.create': 'Tạo bài post',
		'studio.empty': 'Chưa có bài viết nào.',
		'studio.emptyOwner': 'Chưa có bài viết nào. Bấm "Tạo bài post" để thêm bài kèm hình ảnh, video hoặc âm nhạc.',
		'studio.ownerBadge': 'CHẾ ĐỘ CHỦ BLOG',
		'studio.lock': 'KHOÁ',
		'studio.ownerPrompt': 'Nhập mã chủ blog để mở nút tạo bài post:',
		'studio.wrongPass': 'Sai mã.',
		'studio.modalTitle': 'Tạo Bài Post Mới',
		'studio.close': 'ĐÓNG [X]',
		'studio.titleLabel': 'Tiêu đề',
		'studio.titlePh': 'VD: Ghi chép DP Bitmask bằng C++',
		'studio.descLabel': 'Mô tả ngắn',
		'studio.descPh': 'Tóm tắt nhanh điều bạn học được...',
		'studio.bodyLabel': 'Nội dung',
		'studio.bodyPh': 'Viết ghi chép học tập, Linux, CTF hoặc nhật ký làm dự án...',
		'studio.mediaLabel': 'Đính kèm media (tự chặn ảnh 18+, kinh dị & âm thanh khó nghe)',
		'studio.addImage': '+ Hình ảnh',
		'studio.addVideo': '+ Video',
		'studio.addAudio': '+ Âm nhạc',
		'studio.urlPh': 'Hoặc dán link https:// an toàn (ảnh / video / nhạc)',
		'studio.addUrl': 'Thêm link',
		'studio.publish': 'Đăng bài',
		'studio.downloadMd': 'Tải file .md',
		'studio.delete': 'XOÁ',
		'studio.safeReady': 'BỘ LỌC AN TOÀN ĐANG BẬT',
		'studio.missingTitle': 'Vui lòng nhập tiêu đề bài viết.',
		'studio.quotaErr': 'File quá nặng để lưu trong trình duyệt (~3MB). Hãy dùng file nhẹ hơn hoặc dán link HTTPS.',
		'filter.nsfw': 'Đã chặn: Không cho phép nội dung 18+ / nhạy cảm.',
		'filter.nsfwPixel': 'Đã chặn: Hình ảnh có dấu hiệu 18+ không hợp lệ.',
		'filter.horror': 'Đã chặn: Không cho phép nội dung kinh dị / máu me.',
		'filter.horrorPixel': 'Đã chặn: Hình ảnh bị gắn cờ kinh dị / máu me.',
		'filter.audioText': 'Đã chặn: Không cho phép âm thanh kinh dị / screamer.',
		'filter.audioHarsh': 'Đã chặn: Phát hiện âm thanh quá gắt, rè hoặc khó nghe.',
		'filter.badUrl': 'Đã chặn: Vui lòng dùng link http(s) hợp lệ.',
		'archive.title': 'Nhật Ký Cá Nhân & Ghi Chép',
		'archive.sub':
			'Ghi chép hành trình tự học cấp 3: C++, Linux, Cybersecurity và các dự án nhỏ.',
		'archive.open': 'MỞ BÀI ↗',
		'post.back': '← TẤT CẢ BÀI VIẾT',
		'fx.on': 'HIỆU ỨNG: BẬT',
		'fx.off': 'HIỆU ỨNG: TẮT',
		'fx.low': 'SÁNG: NHẸ',
		'fx.med': 'SÁNG: VỪA',
		'fx.high': 'SÁNG: RÕ',
		'theme.dark': 'TỐI',
		'theme.light': 'SÁNG',
		'footer.note': 'NHẬT KÝ HỌC TIN HỌC · MỤC TIÊU VNU-HCM',
		'footer.archive': 'LƯU TRỮ',
		'footer.about': 'GIỚI THIỆU',
		'about.p1':
			'Chào bạn, mình là Awinphz — học sinh cấp 3 thích Linux, lập trình thi đấu C++ và làm dự án nhỏ, với mong ước được học ngành Khoa học máy tính hoặc Cybersecurity.',
		'about.p2':
			'Hiện tại mình đang cố gắng ôn luyện cho nguyện vọng lớn nhất là đậu vào VNU-HCM, đồng thời ghi lại những gì mình học được mỗi ngày.',
		'about.interestsTitle': 'Sở thích & Nguyện vọng',
		'about.donateTitle': 'Donate me a coffee',
		'about.donateBody':
			'Nếu những ghi chép tự học hoặc dự án nhỏ ở đây giúp ích cho bạn, bạn có thể mời mình một ly cà phê hoặc kết nối qua RSS và GitHub.',
	},
};

const STORAGE_KEY = 'awinphz-lang';

export function getCurrentLang(): Lang {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === 'vi' || saved === 'en') return saved;
	} catch {}
	return 'en';
}

export function t(key: string): string {
	const lang = getCurrentLang();
	return translations[lang]?.[key] ?? translations.en[key] ?? key;
}

export function applyLang(lang: Lang) {
	const dict = translations[lang] ?? translations.en;
	document.documentElement.lang = lang;

	document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
		const key = el.dataset.i18n;
		if (key && dict[key]) el.textContent = dict[key];
	});

	document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-i18n-placeholder]').forEach((el) => {
		const key = el.dataset.i18nPlaceholder;
		if (key && dict[key]) el.placeholder = dict[key];
	});

	document.querySelectorAll<HTMLElement>('[data-lang-option]').forEach((opt) => {
		opt.classList.toggle('is-active', opt.dataset.langOption === lang);
	});

	document.querySelectorAll<HTMLButtonElement>('[data-lang-toggle]').forEach((btn) => {
		btn.setAttribute('aria-label', lang === 'en' ? 'Chuyển sang Tiếng Việt' : 'Switch to English');
	});

	window.dispatchEvent(new CustomEvent('awinphz:lang-changed'));
}

export function initI18n() {
	let current: Lang = 'en';
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === 'vi' || saved === 'en') current = saved;
	} catch {}

	applyLang(current);

	document.querySelectorAll<HTMLButtonElement>('[data-lang-toggle]').forEach((btn) => {
		btn.addEventListener('click', () => {
			current = current === 'en' ? 'vi' : 'en';
			try {
				localStorage.setItem(STORAGE_KEY, current);
			} catch {}
			applyLang(current);
		});
	});
}
