
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getAllPosts } from '@/lib/blog';
import { getAllQuotes } from '@/lib/quotes';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Github, Linkedin, Twitter } from 'lucide-react';

export default function Home() {
  const aboutImage = PlaceHolderImages.find(p => p.id === 'about-portrait');
  const latestTechPosts = getAllPosts('tech');
  const latestLifePosts = getAllPosts('life-musings');
  const latestPosts = [...latestTechPosts, ...latestLifePosts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 2);
  const featuredQuotes = getAllQuotes().slice(0, 2);

  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="space-y-16">
        <div className="flex flex-col-reverse sm:flex-row items-center sm:items-start gap-8">
          <div className="flex-1 space-y-4 text-center sm:text-left">
            <div className="text-lg text-muted-foreground space-y-4">
              <p>Hello and Welcome!</p>
              <p>
                I'm a Software Engineer at Google with a deep passion for System Architecture.
              </p>
              <p>
                Professionally, I build and scale complex systems. Personally, I'm driven by an insatiable curiosity and the belief that there's always something new to learn.
              </p>
              <p>
                I'll explore anything that catches my interest.
              </p>
              <p>
                I'm glad you're here, and I hope you find something that
                resonates.
              </p>
            </div>
            <div className="flex justify-center sm:justify-start gap-2 pt-2">
              <Button variant="ghost" size="icon" asChild>
                <Link href="https://www.linkedin.com/in/kumari-priyanka-singh/" target="_blank" aria-label="LinkedIn">
                  <Linkedin className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" asChild>
                <Link href="https://x.com/psingh_1610" target="_blank" aria-label="Twitter">
                  <Twitter className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" asChild>
                <Link href="https://github.com/kumaripriyankasingh" target="_blank" aria-label="GitHub">
                  <Github className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="w-48 h-48 sm:w-56 sm:h-56 relative shrink-0">
            {aboutImage && (
              <Image
                src={aboutImage.imageUrl}
                alt={aboutImage.description}
                width={224}
                height={224}
                className="rounded-full object-cover border-4 border-background shadow-md"
                data-ai-hint={aboutImage.imageHint}
                priority
              />
            )}
          </div>
        </div>

        <Separator />

        <div>
          <h2 className="text-3xl font-bold tracking-tight text-primary font-headline mb-8 text-center sm:text-left">
            Latest Posts
          </h2>
          <div className="space-y-8">
            {latestPosts.map(post => (
              <Link href={`/${post.category}/${post.slug}`} key={post.slug} className="group block">
                <Card className="transition-all duration-300 ease-in-out group-hover:shadow-lg group-hover:border-accent">
                  <CardContent className="p-6">
                    <p className="text-sm text-muted-foreground">{format(new Date(post.date), 'MMMM d, yyyy')}</p>
                    <h3 className="text-xl font-bold mt-2 text-primary group-hover:text-accent transition-colors font-headline">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-muted-foreground">{post.excerpt}</p>
                    <p className="pt-3 text-sm font-medium text-accent group-hover:underline">Read more &rarr;</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button asChild variant="outline">
              <Link href="/tech">View All Posts</Link>
            </Button>
          </div>
        </div>

        <Separator />

        <div>
          <h2 className="text-3xl font-bold tracking-tight text-primary font-headline mb-8 text-center sm:text-left">
            Favorite Quotes
          </h2>
          <div className="space-y-6">
            {featuredQuotes.map((quote, index) => (
              <blockquote key={index} className="border-l-4 border-accent pl-4 italic text-lg text-foreground/90">
                <p>{quote.text}</p>
                {quote.author && (
                  <cite className="block mt-2 text-base not-italic text-muted-foreground">— {quote.author}</cite>
                )}
              </blockquote>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button asChild variant="outline">
              <Link href="/quotes">More Quotes</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
