export interface Quote {
    text: string;
    author?: string;
  }
  
  const quotes: Quote[] = [
    {
      text: 'The most impressive people I know are not defined by their success; they\'re defined by their failures and how they overcame them.',
      author: 'Ed Catmull',
    },
    {
      text: 'Live in the present, launch yourself on every wave, find your eternity in each moment. Fools stand on their island of opportunities and look toward another land. There is no other land; there is no other life but this.',
      author: 'Henry David Thoreau',
    },
    {
      text: 'It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood; who strives valiantly; who errs, who comes short again and again, because there is no effort without error and shortcoming; but who does actually strive to do the deeds; who knows great enthusiasms, the great devotions; who spends himself in a worthy cause; who at the best knows in the end the triumph of high achievement, and who at the worst, if he fails, at least fails while daring greatly, so that his place shall never be with those cold and timid souls who neither know victory nor defeat.',
      author: 'Theodore Roosevelt',
    },
    {
        text: 'The reasonable man adapts himself to the world: the unreasonable one persists in trying to adapt the world to himself. Therefore all progress depends on the unreasonable man.',
        author: 'George Bernard Shaw'
    }
  ];
  
  export function getAllQuotes(): Quote[] {
    return quotes;
  }
  