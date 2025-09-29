import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const aboutImage = PlaceHolderImages.find(p => p.id === 'about-portrait');

  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="space-y-8">
        <div className="flex flex-col-reverse sm:flex-row items-center sm:items-start gap-8">
          <div className="flex-1 space-y-4 text-center sm:text-left">
            <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl font-headline">
              A Space for Thoughts
            </h1>
            <p className="text-lg text-muted-foreground">
              Welcome to my personal corner of the internet. This site is a minimalist experiment in self-expression,
              inspired by the clean, content-focused design of platforms like Paul Graham&apos;s essays. It&apos;s a place for
              me to publish articles, share updates, and connect with like-minded individuals.
            </p>
            <p className="text-lg text-muted-foreground">
              I am a software engineer with a passion for clean code, user-centric design, and the potential of
              technology to solve meaningful problems. Here, I explore topics ranging from web development and AI to
              productivity and personal growth.
            </p>
            <p className="text-lg text-muted-foreground">
              The goal is simplicity. No distractions, just content. I hope you find something valuable or
              thought-provoking during your visit.
            </p>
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
      </div>
    </div>
  );
}
