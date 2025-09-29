import Link from 'next/link';
import { Rss } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t">
      <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
        <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} Minimalist Muse. All rights reserved.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/rss.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 text-sm"
          >
            <Rss className="h-4 w-4" />
            <span>RSS Feed</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
