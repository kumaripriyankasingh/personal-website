import { ContactForm } from '@/components/ContactForm';

export default function ContactPage() {
  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl font-headline">Contact Me</h1>
        <p className="mt-2 text-lg text-muted-foreground">Have a question or want to work together?</p>
      </header>
      <ContactForm />
    </div>
  );
}
