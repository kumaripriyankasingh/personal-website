import Link from 'next/link';
import { getAllPosts } from '@/lib/blog';
import { format } from 'date-fns';

export default function TechPage() {
  const posts = getAllPosts('tech');

  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl font-headline">Tech</h1>
        <p className="mt-2 text-lg text-muted-foreground">A collection of articles about technology, software, and development.</p>
      </header>
      <div className="space-y-12">
        {posts.map(post => (
          <article key={post.slug}>
            <Link href={`/tech/${post.slug}`} className="group block">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{format(new Date(post.date), 'MMMM d, yyyy')}</p>
                <h2 className="text-2xl font-bold tracking-tight text-primary group-hover:text-accent transition-colors font-headline">
                  {post.title}
                </h2>
                <p className="text-muted-foreground leading-relaxed">{post.excerpt}</p>
                <p className="pt-2 text-sm font-medium text-accent group-hover:underline">Read more &rarr;</p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
