export interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  image: string;
  imageHint: string;
}

const posts: Post[] = [
  {
    slug: 'the-art-of-minimalism',
    title: 'The Art of Minimalism in Web Design',
    date: '2024-07-28',
    excerpt: 'Exploring how less can be more in the digital space, inspired by pioneers like Paul Graham.',
    content: `In an era of digital noise, minimalism isn't just an aesthetic; it's a philosophy. It champions clarity, focus, and purpose. When applied to web design, it transforms user experience from a chaotic journey into a serene, intuitive path. This approach, famously embodied by sites like Paul Graham's, strips away the non-essential to elevate the content itself.

### Core Principles
The core principle is simple: **every element on the page must serve a purpose**. If it doesn't, it's a distraction. This means prioritizing:
*   Typography
*   White space
*   A deliberate color palette

This is far more effective than flashy animations and complex layouts. The result is a site that is not only *faster to load* but also easier to navigate and read.

Adopting minimalism requires discipline. It's a constant process of questioning and refining. "Does this element add value?" "Can this be communicated more simply?" By embracing this mindset, we create digital spaces that respect the user's attention and deliver information with unparalleled efficiency. You can read more at [example.com](https://example.com).`,
    image: 'https://picsum.photos/seed/post1/1200/800',
    imageHint: 'abstract technology',
  },
  {
    slug: 'building-with-nextjs',
    title: 'Why Next.js is My Go-To Framework',
    date: '2024-07-21',
    excerpt: 'A deep dive into the features that make Next.js a powerful tool for modern web development.',
    content: `For any developer serious about building fast, scalable, and SEO-friendly web applications, Next.js has become an indispensable tool. It's more than just a React framework; it's a comprehensive ecosystem that solves many of the common challenges in web development right out of the box.

Server-side rendering (SSR) and static site generation (SSG) are perhaps its most celebrated features. They allow for incredibly fast page loads and optimal search engine indexing. But the magic of Next.js lies deeper, in its file-based routing, API routes, and seamless integration with Vercel for deployment.

The introduction of the App Router and Server Components has further revolutionized the development experience. By enabling developers to write UI that can be rendered and cached on the server, Next.js significantly reduces the amount of JavaScript sent to the client, leading to dramatic performance improvements. This is the future of web development, and Next.js is leading the charge.`,
    image: 'https://picsum.photos/seed/post2/1200/800',
    imageHint: 'minimalist architecture',
  },
  {
    slug: 'the-rise-of-ai',
    title: 'The Quiet Integration of AI in Our Daily Tools',
    date: '2024-07-15',
    excerpt: 'From code completion to content generation, AI is becoming the silent partner in our creative process.',
    content: `Artificial intelligence is no longer the stuff of science fiction. It has quietly woven itself into the fabric of our daily digital tools, acting as a silent partner that enhances our productivity and creativity. Think of the code suggestions in your IDE, the grammar checks in your word processor, or the photo enhancements on your smartphone.

Generative AI, in particular, has opened up new frontiers. Tools that can draft emails, summarize long documents, or even generate entire articles from a simple prompt are becoming commonplace. For creators, this technology is a powerful assistant. It can break through writer's block by suggesting ideas, outlines, and titles, as seen in the content tool on this very site.

The key is to view AI not as a replacement for human creativity, but as an amplifier. It handles the repetitive, formulaic tasks, freeing us to focus on the higher-level strategic and emotional aspects of creation. The future belongs to those who can effectively collaborate with these intelligent systems.`,
    image: 'https://picsum.photos/seed/post3/1200/800',
    imageHint: 'nature path',
  },
];

export function getAllPosts(): Post[] {
  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostBySlug(slug: string): Post | undefined {
  return posts.find(post => post.slug === slug);
}
