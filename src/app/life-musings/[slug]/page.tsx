import { getPostBySlug, getAllPostSlugs } from '@/lib/blog';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import Image from 'next/image';

type Props = {
  params: { slug: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPostBySlug(params.slug, 'life-musings');

  if (!post) {
    return {
      title: 'Post not found',
    };
  }

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      images: [
        {
          url: post.image,
        },
      ],
    },
  };
}

export async function generateStaticParams() {
  return getAllPostSlugs('life-musings');
}

export default function LifeMusingsPostPage({ params }: Props) {
  const post = getPostBySlug(params.slug, 'life-musings');

  if (!post) {
    notFound();
  }

  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Button variant="ghost" asChild className="pl-0 text-accent hover:text-accent">
          <Link href="/life-musings">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Life & Musings
          </Link>
        </Button>
      </div>
      <article>
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl font-headline">
            {post.title}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Published on {format(new Date(post.date), 'MMMM d, yyyy')}
          </p>
        </header>

        {post.image && (
          <div className="mb-8 rounded-lg overflow-hidden shadow-lg relative" style={{aspectRatio: '16 / 9'}}>
            <Image
              src={post.image}
              alt={post.title}
              fill
              className="object-contain"
              data-ai-hint={post.imageHint}
              priority
            />
          </div>
        )}

        <div className="prose prose-lg dark:prose-invert prose-p:leading-relaxed prose-headings:font-headline prose-headings:text-primary prose-a:text-accent hover:prose-a:underline prose-strong:text-primary">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </article>
    </div>
  );
}
