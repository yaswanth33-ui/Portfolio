import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import BlogPreviewClient from './BlogPreviewClient';

interface PostMeta { title: string; excerpt: string; slug: string }

function getPosts(): PostMeta[] {
  try {
    const dir = path.join(process.cwd(), 'content', 'posts');
    const files = fs.readdirSync(dir).slice(0, 3);
    return files.map(file => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf-8');
      const { data, content } = matter(raw);
      return { title: data.title || file.replace(/\.md$/, ''), excerpt: (data.excerpt || content.slice(0, 140)) + '…', slug: file.replace(/\.md$/, '') };
    });
  } catch (e) {
    return [];
  }
}

export default function BlogPreview() {
  const posts = getPosts();
  return <BlogPreviewClient posts={posts} />;
}

