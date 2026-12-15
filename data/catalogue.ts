export interface Book {
  id: string;
  href: string;
  volume: string;
  category: string;
  date: string;
  image: string;
  mockupImage?: string;
  wideBannerImage?: string;
  title: string;
  subtitle: string;
  description: string;
  excerpt: string;
  pdf: string;
  amazonUrl: string;
  paystackUrl: string;
  selarUrl?: string;
  comingSoon: boolean;
  published?: boolean;
  priceNgn?: number;
  priceUsd?: number;
  discountPercent?: number;
  discountLabel?: string;
  sortOrder?: number;
}

export interface PodcastEpisode {
  id: string;
  label: string;
  title: string;
  summary: string;
  status: string;
  image: string;
  audioUrl?: string;
  duration?: string;
  script?: string;
  published?: boolean;
  sortOrder?: number;
}

export interface DiscountCode {
  id: string;
  code: string;
  title: string;
  type: 'percent' | 'fixed_ngn';
  value: number;
  appliesTo: string;
  active: boolean;
  expiresAt: string;
}

export interface StoreSettings {
  defaultPriceNgn: number;
  defaultPriceUsd: number;
  ngnPerUsdRate: number;
  globalDiscountPercent: number;
  globalDiscountLabel: string;
  announcementText: string;
  announcementActive: boolean;
}

export interface ReaderInquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAtMs?: number;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
  image: string;
  readTime?: string;
  externalUrl?: string;
  published?: boolean;
  sortOrder?: number;
}

export interface AdminInvite {
  email: string;
  name: string;
  role: 'Author' | 'Editor' | 'Admin';
  addedBy: string;
  createdAtMs?: number;
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  muted?: boolean;
}

export const BRAND_ASSETS = {
  logoDarkBg: '/optimized/logo-dark-bg.webp',
  logoLightBg: '/optimized/logo-light-bg.webp',
  iconDarkBg: '/optimized/icon-dark-bg.webp',
  iconLightBg: '/optimized/icon-light-bg.webp',
  signatureLogo: '/amanah-signature-logo.webp',
  authorPhoto: '/optimized/amanah-saais-author.webp',
  substackUrl: 'https://open.substack.com/pub/amanahsaais',
  instagramUrl: 'https://www.instagram.com/aman_saais',
  tiktokUrl: 'https://www.tiktok.com/@voiceofamanah',
  linkedinUrl: 'https://www.linkedin.com/in/faithakande',
  email: 'amanahsaais@gmail.com',
};

export const PRICE = '₦15,000';
export const USD_PRICE = 'approx. $11.34';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  defaultPriceNgn: 15000,
  defaultPriceUsd: 11.34,
  ngnPerUsdRate: 1322.75,
  globalDiscountPercent: 0,
  globalDiscountLabel: '',
  announcementText: '',
  announcementActive: false,
};

export const books: Book[] = [
  {
    comingSoon: false,
    id: 'book-one',
    href: '/books/book-one',
    volume: 'Book One',
    category: 'Novel',
    date: 'May 25, 2025',
    image: '/optimized/book-one.webp',
    mockupImage: '/optimized/book-one-mockup.webp',
    wideBannerImage: '/optimized/island-nights-part-one-wide.webp',
    title: 'Arcane du Beltah: Island Nights',
    subtitle: 'Part One',
    description:
      'Welcome to ARCANE DU BELTAH: ISLAND NIGHTS Book ONE, an African fantasy series blending mystery, friendship, romance, advanced technology and supernatural wonder.\n\nOn the eve of her thirtieth birthday, Raven feels as though life has passed her by. She is trapped in an ordinary routine in Abuja while the dreams she once carried, travel, purpose, love and freedom—seem increasingly distant. Her fearless best friend, Lilian Folakemi Daniel, refuses to let Raven disappear inside her disappointment.\n\nEverything changes when Raven and Lilian enter a competition for a two-week holiday on Beltah, an impossible island protected from the outside world. Against every expectation, they win.\n\nTheir journey takes them from Nigeria through Japan and into a private aircraft flying towards what appears to be empty ocean. Then the sky opens.\n\nBeyond Beltah’s invisible shield lies a breathtaking world of tropical beaches, luminous cities, secret technology and power. But paradise is never as simple as it appears. The island seems to recognise Raven, and every beautiful discovery draws her closer to a truth she does not yet understand.\n\nLilian embraces Beltah with her usual confidence and develops an unexpected connection with Andre, their caretaker. Raven, overwhelmed by the island’s nightlife, escapes into the quiet, only to collide with Micah Ling, Beltah’s proud, guarded and dangerously influential creator. One ruined suit, one apology and one early-morning phone call begin a relationship neither of them planned.\n\nAs Raven rediscovers her courage, laughter and sense of adventure, darker forces move behind Beltah’s glittering surface. Micah faces betrayal, pressure from an estranged father and a conspiracy surrounding the revolutionary Eclipse VR system. Raven must decide whether the island is offering her a second chance—or drawing her into a destiny that could change both worlds.\n\nARCANE DU BELTAH: ISLAND NIGHTS\n\nBook One — Through the Shield',
    excerpt:
      'Night settled over the island like a secret being kept by the sea. Every light along the shore looked ordinary until Amanah looked twice; then each one became a sign, a quiet promise that the world she knew was only the first layer of the story.',
    pdf: '/excerpts/arcane-du-beltah-book-one-excerpt.pdf',
    amazonUrl:
      'https://www.amazon.com/Arcane-Du-Beltah-Island-Nights-ebook/dp/B0HJ7719YF/ref=sr_1_1?dib=eyJ2IjoiMSJ9.CxCcJFU2nLDFWZ2y_I1hqt7NGVOxQKQE5e9FNjHkx8HGjHj071QN20LucGBJIEps.65QKABuPNIYRwg-3CRjFSNIvAWT9oggMjGC0GQgg_RY&dib_tag=se&keywords=arcane+du+beltah+book&qid=1790701568&sr=8-1',
    paystackUrl: 'https://paystack.shop/pay/pzgls2hyaw',
    selarUrl: 'https://selar.com/6z76263466',
  },
  {
    comingSoon: false,
    id: 'book-two',
    href: '/books/book-two',
    volume: 'Book Two',
    category: 'Novel',
    date: 'May 23, 2025',
    image: '/optimized/book-two.webp',
    mockupImage: '/optimized/book-two-mockup.webp',
    wideBannerImage: '/optimized/island-nights-part-two-wide.webp',
    title: 'Arcane du Beltah: Island Nights',
    subtitle: 'Part Two',
    description:
      'Part Two carries the story into a more dangerous and intimate chapter, where every answer opens another door and every bond is tested by what the island refuses to reveal.',
    excerpt:
      'Above the bridge, the sky was split between storm and gold. She could feel the island below her, breathing through towers, water, and prayer. Somewhere ahead, the next truth waited, but it would not come gently.',
    pdf: '/excerpts/arcane-du-beltah-book-two-excerpt.pdf',
    amazonUrl:
      'https://www.amazon.com/Arcane-Du-Beltah-Island-Nights-ebook/dp/B0HJ7719YF/ref=sr_1_1?crid=1W25SBUWUXK92&dib=eyJ2IjoiMSJ9.udP2G7HJzbfqH8tp0nwavQ.3YOMUBl4pE3eQTXSTwz52Tzeoq2DjFAXGoaHaF6lYns&dib_tag=se&keywords=arcane+du+beltah+book+two&qid=1791874666&sprefix=arcane+du+beltah+book+two%2Caps%2C280&sr=8-1',
    paystackUrl: 'https://paystack.shop/pay/upo8hau6f1',
    selarUrl: 'https://selar.com/655y47s48q',
  },
  {
    comingSoon: true,
    id: 'the-she-wolf-breathes',
    href: '/books/the-she-wolf-breathes',
    volume: 'The She-Wolf Breathes',
    category: 'Ebook',
    date: '',
    image: '/optimized/the-she-wolf-breathes.webp',
    title: 'The She-Wolf Breathes',
    subtitle: 'Ebook',
    description: 'The She-Wolf Breathes by Amanah Saais. Coming soon as an Ebook.',
    excerpt: '',
    pdf: '',
    amazonUrl: '',
    paystackUrl: '',
  },
  {
    comingSoon: true,
    id: 'storm-kissed',
    href: '/books/storm-kissed',
    volume: 'Storm Kissed',
    category: 'Ebook',
    date: '',
    image: '/optimized/storm-kissed.webp',
    title: 'Storm Kissed',
    subtitle: 'Ebook',
    description: 'Storm Kissed by Amanah Saais. Coming soon as an Ebook.',
    excerpt: '',
    pdf: '',
    amazonUrl: '',
    paystackUrl: '',
  },
  {
    comingSoon: true,
    id: 'hellflames',
    href: '/books/hellflames',
    volume: 'Hellflames',
    category: 'Ebook',
    date: '',
    image: '/optimized/hellflames.webp',
    title: 'Hellflames',
    subtitle: 'Ebook',
    description: 'Hellflames by Amanah Saais. Coming soon as an Ebook.',
    excerpt: '',
    pdf: '',
    amazonUrl: '',
    paystackUrl: '',
  },
];

export const authorProcess = [
  {
    step: '01',
    title: 'World',
    text: 'Every story begins with atmosphere: vivid settings, quiet mysteries, and the feeling that something unseen is close.',
  },
  {
    step: '02',
    title: 'Heart',
    text: 'Characters move through romance, courage, and longing with emotional choices at the center.',
  },
  {
    step: '03',
    title: 'Journey',
    text: 'Each book opens another door into a new world, building a growing library made to linger.',
  },
];

export const defaultBlogPosts: BlogPost[] = [
  {
    id: 'behind-the-stories',
    title: 'Behind the Stories',
    category: 'Behind the Books',
    date: 'May 2025',
    excerpt:
      'How quiet questions about second chances, friendship, and unseen grace grow into unforgettable story worlds.',
    content:
      'Every book begins with a single image that refuses to leave you alone—a character standing at a crossroads, wondering whether the brightest chapters of life have already quietly passed by.\n\nWhen I build a new story world, I want it to feel luminous and alive: a place where wonder sits gently beside laughter, honest prayer, and friendships that hold steady even when everything else shifts.\n\nAcross every novel and upcoming ebook in this bookstore, loyalty and quiet courage sit at the heart of the journey. Writing has reminded me again and again that transformation rarely arrives as thunder; most days it begins with one brave yes.\n\nThank you for reading, sharing your notes, and walking through these stories with me. There are many more books still to come.',
    image: '/optimized/island-nights-part-one-wide.webp',
    readTime: '3 min read',
    externalUrl: '',
    published: true,
    sortOrder: 0,
  },
  {
    id: 'writing-with-faith-and-courage',
    title: 'Writing with Faith & Courage',
    category: 'Faith & Craft',
    date: 'May 2025',
    excerpt:
      'On weaving joy, depth, warmth, and honest reflections of faith into stories that linger long after the last page.',
    content:
      'Readers often ask how faith, humor, romance, and fantasy belong in the same room. To me, life itself has never separated them.\n\nWe laugh at dinner tables on the same week we wrestle with hard decisions. We carry quiet prayers while stepping into unfamiliar cities, new friendships, and unexpected love. Stories feel truest when they hold all of those textures at once—wonder without losing honesty, depth without losing warmth.\n\nMy hope for every novel, poem, and essay in this bookstore is simple: that you close the final page feeling seen, encouraged, and reminded that grace is still at work even in the middle of the mystery.',
    image: '/optimized/amanah-saais-author.webp',
    readTime: '2 min read',
    externalUrl: '',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'notes-from-amanahs-desk',
    title: 'Notes from Amanah’s Desk',
    category: 'Reflections',
    date: 'Weekly Note',
    excerpt:
      'What I am reading, drafting, and dreaming about next—from upcoming ebooks to our companion podcast conversations.',
    content:
      'Welcome to my weekly journal corner. Between drafting upcoming releases like The She-Wolf Breathes, Storm Kissed, and Hellflames, and preparing our companion podcast episodes, this is where I share shorter reflections, poems in progress, and behind-the-scenes letters.\n\nIf you enjoy longer letters straight to your inbox, you can also follow along on Substack, or drop me a note anytime through the contact page. Every reader letter means more than I can put into words.',
    image: '/optimized/book-two-mockup.webp',
    readTime: '2 min read',
    externalUrl: '',
    published: true,
    sortOrder: 2,
  },
];

export const journalNotes = [
  {
    label: 'Podcast',
    date: 'Coming Soon',
    title: 'Behind the Stories',
    text: 'A quiet audio space for the ideas, worldbuilding, and emotional notes behind the books.',
    href: '/podcast',
    image: '/optimized/island-nights-part-one-wide.webp',
  },
  {
    label: 'Bio',
    date: 'Amanah Saais',
    title: 'Meet Amanah',
    text: 'A novelist, writer, and poet crafting immersive stories filled with hope and courage.',
    href: '/about',
    image: '/optimized/amanah-saais-author.webp',
  },
  {
    label: 'Books',
    date: 'Available',
    title: 'Amanah Books',
    text: 'Browse novels and upcoming ebooks available through Paystack, Selar, and Amazon.',
    href: '/books',
    image: '/optimized/book-two-mockup.webp',
  },
];

export const aboutServices: ServiceItem[] = [
  {
    number: '/ 01',
    title: 'Story Worlds',
    description:
      'Atmospheric worlds shaped by vivid settings, hidden mystery, and the quiet pull of destiny.',
  },
  {
    number: '/ 02',
    title: 'Character Emotion',
    description:
      'Romance, courage, loyalty, and choices that stay with readers beyond the last page.',
  },
  {
    number: '/ 03',
    title: 'Faith-led Themes',
    description:
      'Hopeful, faith-based threads woven through mystery, longing, and personal courage.',
  },
  {
    number: '/ 04',
    title: 'Poetry & Prose',
    description:
      'Minimal, lyrical writing that keeps the emotional pulse close and memorable.',
  },
  {
    number: '/ 05',
    title: 'Reader Notes',
    description: 'Coming Soon...',
    muted: true,
  },
];

export const podcastEpisodes: PodcastEpisode[] = [
  {
    id: 'ep-01',
    label: 'Episode 01',
    title: 'Behind the Stories',
    summary:
      'A quiet introduction to the worlds, characters, and emotional threads woven across Amanah Saais’s books.',
    status: 'Coming soon',
    image: '/optimized/island-nights-part-one-wide.webp',
    script:
      '[00:00] Welcome to the Amanah Saais audio corner—a quiet place for the ideas, questions, and heartbeats behind every book.\n[00:18] People often ask where a story truly begins. Rarely does it start with a neat outline. Most times it begins with a single unspoken feeling—a character standing at a crossroads wondering if hope is still allowed.\n[00:42] When I sit down to build a world, I want it to feel close enough to touch: laughter around a table, courage that arrives softly, friendships that refuse to fold, and faith that holds steady inside the mystery.\n[01:08] As new episodes and audiobooks arrive here, you will be able to listen along while following every word right on this page. Thank you for reading, listening, and walking through these stories with me.',
  },
  {
    id: 'ep-02',
    label: 'Episode 02',
    title: 'The Making of Amanah Books',
    summary:
      'A short note on writing across romance, mystery, faith, and courage.',
    status: 'In planning',
    image: '/optimized/book-one-mockup.webp',
  },
  {
    id: 'ep-03',
    label: 'Episode 03',
    title: 'Reader Questions',
    summary:
      'A simple space for reflections, questions, and the small details readers keep returning to.',
    status: 'Coming soon',
    image: '/optimized/book-two-mockup.webp',
  },
];

export function getBookBySlug(slug: string): Book | undefined {
  return books.find((b) => b.id === slug);
}
