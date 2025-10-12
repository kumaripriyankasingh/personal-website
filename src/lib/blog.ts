import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export type PostCategory = 'tech' | 'life-musings';

export interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  image: string;
  imageHint: string;
  category: PostCategory;
}

const contentDirectory = path.join(process.cwd(), 'src');

export function getPostBySlug(slug: string, category: PostCategory): Post | undefined {
  const realSlug = slug.replace(/\.md$/, '');
  const fullPath = path.join(contentDirectory, category, `${realSlug}.md`);
  
  if (!fs.existsSync(fullPath)) {
    return undefined;
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  return {
    slug: realSlug,
    title: data.title,
    date: data.date,
    excerpt: data.excerpt,
    content: content,
    image: data.image,
    imageHint: data.imageHint,
    category,
  };
}

export function getAllPosts(category: PostCategory): Post[] {
  const categoryDirectory = path.join(contentDirectory, category);
  
  if (!fs.existsSync(categoryDirectory)) {
    return [];
  }

  const slugs = fs.readdirSync(categoryDirectory);
  const posts = slugs
    .map(slug => getPostBySlug(slug, category))
    .filter((post): post is Post => post !== undefined);

  // Sort posts by date in descending order
  return posts.sort((post1, post2) => (post1.date > post2.date ? -1 : 1));
}

export function getAllPostSlugs(category: PostCategory): { slug: string }[] {
    const categoryDirectory = path.join(contentDirectory, category);
    
    if (!fs.existsSync(categoryDirectory)) {
        return [];
    }

    const slugs = fs.readdirSync(categoryDirectory);
    return slugs.map(slug => ({
        slug: slug.replace(/\.md$/, '')
    }));
}
