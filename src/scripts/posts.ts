import path from 'node:path';
import { getCollection } from 'astro:content';
import { loadTxtPosts, mergeBlogPosts, type UnifiedPost } from './txtPost';

export type { UnifiedPost };

export async function getAllPosts(): Promise<UnifiedPost[]> {
	const blogDir = path.join(process.cwd(), 'src/content/blog');
	const mdEntries = await getCollection('blog');
	const txtPosts = loadTxtPosts(blogDir, import.meta.env.BASE_URL);
	return mergeBlogPosts(mdEntries, txtPosts, blogDir);
}
