export interface MemoryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  dateLabel: string;
  location: string;
  timelineOrder: number;
  story: string;
  tiltDeg: number;
}

export interface AmazingReason {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  symbol: 'kindness' | 'smile' | 'energy' | 'humor' | 'loyalty' | 'dreamer';
}

export interface BirthdayConfig {
  friendName: string;
  friendNickname: string;
  senderName: string;
  birthday: {
    month: number; // 1-12
    day: number; // 1-31
    year?: number;
    displayDate: string;
    clue: string;
  };
  welcomeHeadline: string;
  welcomeSubline: string;
  cardCoverTitle: string;
  cardCoverSubtitle: string;
  cardInsideGreeting: string;
  cardInsideBody: string;
  cardInsideSignOff: string;
  giftMessageTitle: string;
  giftMessageBody: string;
  secretLetterGreeting: string;
  secretLetterParagraphs: string[];
  secretLetterSignOff: string;
  hiddenSurprise: {
    title: string;
    caption: string;
    message: string;
    imageSrc: string;
  };
  finaleTitle: string;
  finaleMessage: string;
  finaleSubnote: string;
  memories: MemoryPhoto[];
  amazingReasons: AmazingReason[];
}

/**
 * Edit this single configuration object to personalize every name,
 * birthday date, photo path, caption, letter, and quiz question.
 */
export const BIRTHDAY_CONFIG: BirthdayConfig = {
  friendName: 'Gouthami',
  friendNickname: 'Beautiful',
  senderName: 'Bunny',
  birthday: {
    month: 12,
    day: 25,
    year: 2001,
    displayDate: 'December 25',
    clue: 'A magical winter day when the whole world sparkles with lights (December 25).',
  },
  welcomeHeadline: 'Hey Beautiful! Someone has prepared a little surprise for you...',
  welcomeSubline:
    'Step beyond the stars into a corner of the sky made just for your laughter, our memories, and everything that makes you unforgettable.',
  cardCoverTitle: 'For You, Gouthami',
  cardCoverSubtitle: 'A Birthday Keepsake',
  cardInsideGreeting: 'Happy Birthday, Dearest Gouthami',
  cardInsideBody:
    'Every ordinary afternoon somehow turns golden the moment you walk into the room. You carry warmth without trying, turn detours into the best stories, and remind everyone around you how effortless kindness can be. Today the whole universe pauses to celebrate the light you bring into my life.',
  cardInsideSignOff: 'Always cheering for you,',
  giftMessageTitle: 'A Little Box of Stardust & Promises',
  giftMessageBody:
    'Inside this box is an infinite voucher for spontaneous sunset drives, late-night coffee confessions, emergency playlists, and a friend who will always save you the warmest seat at the table. Here is to your brightest, softest, most fearless year yet.',
  secretLetterGreeting: 'My dearest Gouthami,',
  secretLetterParagraphs: [
    'If I could bottle the feeling of laughing with you until our sides hurt on a quiet Tuesday evening, I would keep it on the top shelf forever. People talk about lucky stars, and somehow mine led straight to a friendship with you.',
    'Thank you for being the person who remembers the tiny details, who checks in when the sky feels heavy, and who turns even the simplest coffee run into a memory I still replay with a smile.',
    'Watching you grow braver, kinder, and more wonderfully yourself each year is one of the greatest privileges of my life. Whatever dreams are waiting on your horizon this year, I hope they arrive softly and exceed every single wish you whisper tonight.',
  ],
  secretLetterSignOff: 'With all the gratitude in my heart,',
  hiddenSurprise: {
    title: 'You Found the Hidden Star',
    caption: 'Our secret midnight wish under the Milky Way',
    message:
      'Because you are the kind of person who notices the quiet magic others walk past — here is a hidden promise: whenever you need a reset, text me the word "stargaze" and we are grabbing blankets, warm drinks, and a playlist for the hills.',
    imageSrc: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.23 AM.jpeg',
  },
  finaleTitle: 'HAPPY BIRTHDAY',
  finaleMessage:
    "No matter how many birthdays pass, I hope life always gives you a thousand reasons to smile. Thank you for being an amazing friend. Keep shining, keep smiling, and never stop being the wonderful person you are. Happy Birthday! Your friendship is one of life's most beautiful gifts.",
  finaleSubnote: 'Forever grateful for every laugh, mile, and starlit night we share.',
  memories: [
    {
      id: 'mem-whatsapp-01',
      src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.23 AM.jpeg',
      title: 'A Birthday Memory',
      caption: 'One more moment to cherish',
      dateLabel: 'December 24 · Chapter One',
      location: 'Our Shared Memories',
      timelineOrder: 1,
      story: 'A favorite memory to keep close and smile about whenever the day feels ordinary.',
      tiltDeg: -3,
    },
    {
      id: 'mem-whatsapp-02',
      src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.23 AM (1).jpeg',
      title: 'A Golden Smile',
      caption: 'Endless laughter',
      dateLabel: 'December 24 · Chapter Two',
      location: 'Our Shared Memories',
      timelineOrder: 2,
      story: 'The kind of smile and story that makes a simple moment unforgettable.',
      tiltDeg: 2.5,
    },
    {
      id: 'mem-whatsapp-03',
      src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.24 AM.jpeg',
      title: 'Our Beautiful Adventure',
      caption: 'Crazy memories',
      dateLabel: 'December 24 · Chapter Three',
      location: 'Our Shared Memories',
      timelineOrder: 3,
      story: 'Another chapter in the collection of adventures that always deserve to be replayed.',
      tiltDeg: -2,
    },
    {
      id: 'mem-whatsapp-04',
      src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.24 AM (1).jpeg',
      title: 'Twilight Together',
      caption: 'The best moments are always with you',
      dateLabel: 'December 24 · Chapter Four',
      location: 'Our Shared Memories',
      timelineOrder: 4,
      story: 'A bright little pause in time that carries all the warmth of a perfect memory.',
      tiltDeg: 3.2,
    },
    {
      id: 'mem-whatsapp-05',
      src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.25 AM.jpeg',
      title: 'Golden Evenings',
      caption: 'Together, every moment shines',
      dateLabel: 'December 24 · Chapter Five',
      location: 'Our Shared Memories',
      timelineOrder: 5,
      story: 'A warm evening, a full heart, and a memory worth keeping forever.',
      tiltDeg: -2.6,
    },
    {
      id: 'mem-whatsapp-06',
      src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.26 AM.jpeg',
      title: 'Wishes Written in the Sky',
      caption: 'A wish, a laugh, a memory',
      dateLabel: 'December 24 · Chapter Six',
      location: 'Our Shared Memories',
      timelineOrder: 6,
      story: 'A moment that feels like a wish for even more beautiful days ahead.',
      tiltDeg: 1.8,
    },
    { id: 'mem-whatsapp-07', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.27 AM.jpeg', title: 'Memory Seven', caption: 'A moment worth keeping', dateLabel: 'December 24 · Chapter Seven', location: 'Our Shared Memories', timelineOrder: 7, story: 'Captured joy, laughter, and everything that made this moment special.', tiltDeg: -2.2 },
    { id: 'mem-whatsapp-08', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.27 AM (1).jpeg', title: 'Memory Eight', caption: 'Made for remembering', dateLabel: 'December 24 · Chapter Eight', location: 'Our Shared Memories', timelineOrder: 8, story: 'One of those little moments that stays with us long after the day ends.', tiltDeg: 2.8 },
    { id: 'mem-whatsapp-09', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.29 AM.jpeg', title: 'Memory Nine', caption: 'Smiles all around', dateLabel: 'December 24 · Chapter Nine', location: 'Our Shared Memories', timelineOrder: 9, story: 'A frame filled with good energy and unforgettable company.', tiltDeg: -1.8 },
    { id: 'mem-whatsapp-10', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.29 AM (1).jpeg', title: 'Memory Ten', caption: 'Another favorite chapter', dateLabel: 'December 24 · Chapter Ten', location: 'Our Shared Memories', timelineOrder: 10, story: 'A memory to revisit whenever we want to return to this happy feeling.', tiltDeg: 2.1 },
    { id: 'mem-whatsapp-11', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.29 AM (2).jpeg', title: 'Memory Eleven', caption: 'Pure golden energy', dateLabel: 'December 24 · Chapter Eleven', location: 'Our Shared Memories', timelineOrder: 11, story: 'Warm smiles and a little spark of magic captured forever.', tiltDeg: -2.7 },
    { id: 'mem-whatsapp-12', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.30 AM.jpeg', title: 'Memory Twelve', caption: 'Happiness in a frame', dateLabel: 'December 24 · Chapter Twelve', location: 'Our Shared Memories', timelineOrder: 12, story: 'A beautiful snapshot of a day that felt wonderfully real.', tiltDeg: 1.7 },
    { id: 'mem-whatsapp-13', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.30 AM (1).jpeg', title: 'Memory Thirteen', caption: 'Always worth remembering', dateLabel: 'December 24 · Chapter Thirteen', location: 'Our Shared Memories', timelineOrder: 13, story: 'The kind of memory that makes ordinary days feel more meaningful.', tiltDeg: -3.1 },
    { id: 'mem-whatsapp-14', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.30 AM (2).jpeg', title: 'Memory Fourteen', caption: 'More laughter, more magic', dateLabel: 'December 24 · Chapter Fourteen', location: 'Our Shared Memories', timelineOrder: 14, story: 'A joyful moment preserved in one bright frame.', tiltDeg: 2.4 },
    { id: 'mem-whatsapp-15', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.31 AM.jpeg', title: 'Memory Fifteen', caption: 'Together is golden', dateLabel: 'December 24 · Chapter Fifteen', location: 'Our Shared Memories', timelineOrder: 15, story: 'One more reason to celebrate everything we have shared.', tiltDeg: -1.6 },
    { id: 'mem-whatsapp-16', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.31 AM (1).jpeg', title: 'Memory Sixteen', caption: 'A lovely little story', dateLabel: 'December 24 · Chapter Sixteen', location: 'Our Shared Memories', timelineOrder: 16, story: 'A snapshot from a story we will keep telling for years.', tiltDeg: 2.9 },
    { id: 'mem-whatsapp-17', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.33 AM.jpeg', title: 'Memory Seventeen', caption: 'Moments like these', dateLabel: 'December 24 · Chapter Seventeen', location: 'Our Shared Memories', timelineOrder: 17, story: 'Simple, warm, and full of the things that matter most.', tiltDeg: -2.3 },
    { id: 'mem-whatsapp-18', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.33 AM (1).jpeg', title: 'Memory Eighteen', caption: 'Forever in the album', dateLabel: 'December 24 · Chapter Eighteen', location: 'Our Shared Memories', timelineOrder: 18, story: 'A chapter that deserves a permanent place in our story.', tiltDeg: 1.9 },
    { id: 'mem-whatsapp-19', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.33 AM (2).jpeg', title: 'Memory Nineteen', caption: 'A glowing chapter', dateLabel: 'December 24 · Chapter Nineteen', location: 'Our Shared Memories', timelineOrder: 19, story: 'A favorite view of a friendship full of light and laughter.', tiltDeg: -1.4 },
    { id: 'mem-whatsapp-20', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.34 AM.jpeg', title: 'Memory Twenty', caption: 'One beautiful moment', dateLabel: 'December 24 · Chapter Twenty', location: 'Our Shared Memories', timelineOrder: 20, story: 'Something worth celebrating again and again.', tiltDeg: 2.5 },
    { id: 'mem-whatsapp-21', src: '/src/assets/images/WhatsApp Image 2026-12-24 at 10.15.34 AM (1).jpeg', title: 'Memory Twenty-One', caption: 'The latest star in our sky', dateLabel: 'December 24 · Chapter Twenty-One', location: 'Our Shared Memories', timelineOrder: 21, story: 'The newest addition to a collection of moments we will always treasure.', tiltDeg: -2.5 },
  ],
  amazingReasons: [
    {
      id: 'r1',
      title: 'Your Unshakable Kindness',
      subtitle: 'Chapter One of You',
      description:
        'You make people feel genuinely heard in a rushed world. You remember the soft details, check in with open arms, and treat everyone with effortless grace.',
      symbol: 'kindness',
    },
    {
      id: 'r2',
      title: 'That Radiant, Contagious Smile',
      subtitle: 'Chapter Two of You',
      description:
        'The kind of smile that changes the temperature of an entire room and makes even a dreary Monday afternoon feel like a sunlit holiday.',
      symbol: 'smile',
    },
    {
      id: 'r3',
      title: 'Your Warm Positive Energy',
      subtitle: 'Chapter Three of You',
      description:
        'Even when plans unravel or skies turn gray, you somehow discover the silver lining and turn stress into a story we laugh about later.',
      symbol: 'energy',
    },
    {
      id: 'r4',
      title: 'Your Wonderfully Funny Nature',
      subtitle: 'Chapter Four of You',
      description:
        'Your timing, your inside jokes, and your unstoppable giggle fits have cured more bad days than anything else on earth.',
      symbol: 'humor',
    },
    {
      id: 'r5',
      title: 'Your Unforgettable Friendship',
      subtitle: 'Chapter Five of You',
      description:
        'Loyal through every high and low, honest when it matters most, and steady like a lighthouse—knowing you is one of life’s rarest gifts.',
      symbol: 'loyalty',
    },
    {
      id: 'r6',
      title: 'The Way You Dream Big',
      subtitle: 'Chapter Six of You',
      description:
        'You move toward the future with curiosity, elegance, and heart. Watching you chase what lights you up is endlessly inspiring.',
      symbol: 'dreamer',
    },
  ],
};
