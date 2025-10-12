import { getAllPosts } from '@/lib/blog';

const URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:9002';

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, c => {
    switch (c) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case "'":
        return '&apos;';
      case '"':
        return '&quot;';
      default:
        return c;
    }
  });
}

export async function GET() {
  const techPosts = getAllPosts('tech');
  const lifePosts = getAllPosts('life-musings');
  const allPosts = [...techPosts, ...lifePosts].sort((post1, post2) => (post1.date > post2.date ? -1 : 1));

  const rssFeed = `
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Priyanka Singh</title>
    <link>${URL}</link>
    <description>A personal website for Priyanka Singh.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${URL}/rss.xml" rel="self" type="application/rss+xml" />
    ${allPosts
      .map(post => {
        const postUrl = `${URL}/${post.category}/${post.slug}`;
        return `
      <item>
        <title>${escapeXml(post.title)}</title>
        <link>${postUrl}</link>
        <description>${escapeXml(post.excerpt)}</description>
        <pubDate>${new Date(post.date).toUTCString()}</pubDate>
        <guid>${postUrl}</guid>
      </item>
    `;
      })
      .join('')}
  </channel>
</rss>
`.trim();

  return new Response(rssFeed, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
