export interface Quote {
    text: string;
    author?: string;
  }
  
  const quotes: Quote[] = [
    {
      text: 'Nothing is as good or as bad as it seems.',
      author: 'Morgan Housel',
    },
    {
      text: 'Without Music, life would be a mistake.',
      author: 'Friedrich Nietzsche',
    },
    {
      text: 'A friend is someone who knows all about you and still loves you.',
      author: 'Elbert Hubbard',
    },
    {
      text: 'There is never a time or place for true love. It happens accidentally, in a heartbeat, in a single flashing, throbbing moment.',
      author: 'Sarah Dessen',
    },
    {
      text: 'The most impressive people I know are not defined by their success; they\'re defined by their failures and how they overcame them.',
      author: 'Ed Catmull',
    },
    {
      text: 'Live in the present, launch yourself on every wave, find your eternity in each moment. Fools stand on their island of opportunities and look toward another land. There is no other land; there is no other life but this.',
      author: 'Henry David Thoreau',
    },
    {
        text: 'The reasonable man adapts himself to the world: the unreasonable one persists in trying to adapt the world to himself. Therefore all progress depends on the unreasonable man.',
        author: 'George Bernard Shaw'
    },
    {
        text: 'Love all, trust a few, Do wrong to none.',
        author: 'William Shakespeare'
    },
    {
      text: 'Always forgive your enemies; nothing annoys them so much.',
      author: 'Oscar Wilde'
    },
    {
      text: 'I am so clever that sometimes I don\'t understand a single word of what I am saying.',
      author: 'Oscar Wilde'
    },
    {
      text: 'Controlling your time is the highest dividend money pays.',
      author: 'Morgan Housel'
    },
    {
      text: 'There is your truth and there is my truth. As for the universal truth, it does not exist.',
      author: 'Amish tripathi'
    },
    {
      text: 'The opposite of love is not hate. Hate is just love gone bad. The actual opposite of love is apathy. When you don\'t care a damn as to what happens to the other person.',
      author: 'Amish tripathi'
    }  
  ];
  
  export function getAllQuotes(): Quote[] {
    return quotes;
  }
  