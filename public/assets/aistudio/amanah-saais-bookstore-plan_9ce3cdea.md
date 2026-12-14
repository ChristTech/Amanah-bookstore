# Amanah Saais Bookstore — Complete Redesign Plan

## Goal
Build a stunning, editorial-grade online bookstore for **Amanah Saais**, an author of fantasy/romance novels. The new site will be a **fresh Next.js application** with **vanilla CSS** that strictly follows the brand's navy + cream + gold identity. It will reuse all existing backend data (book catalogue, purchase links, author bio, podcast episodes) while delivering a completely new UI/UX that feels premium, refined, and immersive.

## Brand Identity — Design Rules (from Brand Asset study)

| Token | Value | Usage |
|---|---|---|
| **Navy Primary** | `#1B2A4A` | Backgrounds (dark mode), headings, primary brand color |
| **Cream/Ivory** | `#FAF6F0` | Backgrounds (light mode), text on dark, warm neutral |
| **Gold Accent** | `#C5A55A` | Borders, dividers, fine lines, hover accents, CTAs |
| **Gold Subtle** | `#D4B96E` | Lighter gold for secondary accents |
| **White** | `#FFFFFF` | Clean text on dark backgrounds |
| **Dark Text** | `#1A1A1A` | Body text on light backgrounds |
| **Logo** | Fountain pen nib with quill silhouette | The "I" in SAAIS is replaced by the pen icon |
| **Typography** | Elegant, serif-based (Playfair Display or similar) + clean sans (Outfit/Lato for body) | Editorial, literary feel |
| **Personality** | Editorial & Refined — generous whitespace, subtle animations | NOT flashy or cluttered |

> [!IMPORTANT]
> The logo uses a specific icon where a fountain pen nib with a quill forms the "I" in "SAAIS". Both navy-on-cream and cream-on-navy variants exist. The brand also has a handwritten signature logo (`amanah-signature-logo.webp`). We will use the **official brand logos from the brand asset folder** (Blue Full Logo Transparent for dark mode, White Full Logo Transparent for dark backgrounds).

## User Review Required

> [!IMPORTANT]
> **Dark Mode Default**: The site will launch in dark mode (deep navy backgrounds) with a toggle to switch to light mode (cream/ivory backgrounds). Dark mode creates a more immersive, premium feel aligned with the book covers.

> [!IMPORTANT]
> **Purchase Flow**: We will create an elegant "quick purchase" modal that opens when users click "Buy Now" on any book. The modal will show the book cover, price, and three purchase options (Paystack, Amazon, Selar) as premium-styled buttons — rather than sending users to an external page immediately with no context.

> [!IMPORTANT]
> **No Tailwind**: The existing codebase uses Tailwind extensively. The new build will use **vanilla CSS only** with CSS custom properties for theming. This is a complete departure from the old codebase's styling approach.

## Data to Reuse from Existing Codebase

### Book Catalogue ([catalogue.mjs](file:///c:/Users/adebi/Desktop/2026_Projects/Faith%20Website/Amanah-Sasis/Amanah-Sasis-main/app/shop/catalogue.mjs))
5 books total:
1. **Arcane du Beltah: Island Nights — Part One** (Available, Paystack + Amazon + Selar)
2. **Arcane du Beltah: Island Nights — Part Two** (Available, Paystack + Amazon + Selar)
3. **The She-Wolf Breathes** (Coming Soon, Ebook)
4. **Storm Kissed** (Coming Soon, Ebook)
5. **Hellflames** (Coming Soon, Ebook)

Each book has: `id`, `href`, `volume`, `category`, `date`, `image`, `title`, `subtitle`, `description`, `excerpt`, `pdf`, `amazonUrl`, `paystackUrl`, `selarUrl`, `comingSoon`

### Pricing
- ₦15,000 (approx. $11.34)

### Podcast Episodes
3 episodes (all "Coming Soon"):
1. Behind Island Nights
2. The Making of Amanah Books
3. Reader Questions

### Author Bio
- Novelist, poet, storyteller
- Debut: Arcane du Beltah: Island Nights
- Themes: fantasy, romance, faith, mystery, destiny, courage

### Images to Copy to New Project
All images from `Amanah-Sasis-main/public/`:
- Book covers (webp originals)
- Book mockups (3D rendered)
- Movie poster banners
- Author photo
- Signature logo
- Excerpt PDFs
- Melodrama font
- Favicons/icons

Brand logos from `AMANAH SAAIS BRAND ASSET/PNG/`:
- `Blue Full Logo Transparent.png` — for light backgrounds
- `White Full Logo Transparent.png` — for dark backgrounds  
- `Blue Icon Transparent.png` — favicon/icon mark
- `Whtie icon Transparrent.png` — icon on dark backgrounds

---

## Proposed Changes

### 1. Project Scaffolding

#### [NEW] Next.js App Initialization
Initialize a fresh Next.js project in the workspace root using:
```bash
npx -y create-next-app@latest ./amanah-bookstore --typescript --eslint --no-tailwind --src-dir --app --import-alias "@/*"
```

**File structure:**
```
amanah-bookstore/
├── public/
│   ├── images/             # All book covers, mockups, banners
│   ├── logos/              # Brand logos (both color variants)
│   ├── excerpts/           # PDF excerpts
│   ├── fonts/              # Melodrama variable font
│   └── favicon.png
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with theme provider
│   │   ├── page.tsx         # Home page
│   │   ├── page.module.css  # Home page styles
│   │   ├── globals.css      # Design system + theme tokens
│   │   ├── about/
│   │   │   ├── page.tsx
│   │   │   └── page.module.css
│   │   ├── books/
│   │   │   ├── page.tsx          # All books listing
│   │   │   ├── page.module.css
│   │   │   └── [slug]/
│   │   │       ├── page.tsx      # Individual book detail
│   │   │       └── page.module.css
│   │   ├── podcast/
│   │   │   ├── page.tsx
│   │   │   └── page.module.css
│   │   └── contact/
│   │       ├── page.tsx
│   │       └── page.module.css
│   ├── components/
│   │   ├── Header/
│   │   │   ├── Header.tsx
│   │   │   └── Header.module.css
│   │   ├── Footer/
│   │   │   ├── Footer.tsx
│   │   │   └── Footer.module.css
│   │   ├── BookCard/
│   │   │   ├── BookCard.tsx
│   │   │   └── BookCard.module.css
│   │   ├── PurchaseModal/
│   │   │   ├── PurchaseModal.tsx
│   │   │   └── PurchaseModal.module.css
│   │   ├── ThemeToggle/
│   │   │   ├── ThemeToggle.tsx
│   │   │   └── ThemeToggle.module.css
│   │   └── NewsletterCTA/
│   │       ├── NewsletterCTA.tsx
│   │       └── NewsletterCTA.module.css
│   ├── data/
│   │   └── catalogue.ts     # Book data (ported from catalogue.mjs)
│   ├── context/
│   │   └── ThemeContext.tsx   # Dark/light mode context
│   └── lib/
│       └── utils.ts
└── package.json
```

---

### 2. Design System — `globals.css`

#### [NEW] `src/app/globals.css`

The design system will be built around CSS custom properties for seamless dark/light theming.

```css
/* ═══════════════════════════════════════════
   AMANAH SAAIS — Design System
   Brand: Navy + Cream + Gold
   ═══════════════════════════════════════════ */

/* --- Google Fonts Import --- */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,500&family=Outfit:wght@300;400;500;600&display=swap');

/* --- Custom Font (Melodrama) --- */
@font-face {
  font-family: 'Melodrama';
  src: url('/fonts/melodrama/Melodrama-Variable.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}

/* --- Theme Tokens --- */
:root {
  /* Dark mode (default) */
  --color-bg-primary: #0F1A2E;
  --color-bg-secondary: #1B2A4A;
  --color-bg-card: #1E2F52;
  --color-bg-elevated: #243660;
  --color-text-primary: #FAF6F0;
  --color-text-secondary: #B8B0A4;
  --color-text-muted: #7A7268;
  --color-accent-gold: #C5A55A;
  --color-accent-gold-light: #D4B96E;
  --color-border: rgba(197, 165, 90, 0.2);
  --color-border-strong: rgba(197, 165, 90, 0.4);
  --color-overlay: rgba(15, 26, 46, 0.85);
  
  /* Typography */
  --font-display: 'Playfair Display', 'Melodrama', Georgia, serif;
  --font-body: 'Outfit', system-ui, sans-serif;
  
  /* Spacing scale */
  --space-xs: 0.5rem;
  --space-sm: 1rem;
  --space-md: 1.5rem;
  --space-lg: 2.5rem;
  --space-xl: 4rem;
  --space-2xl: 6rem;
  --space-3xl: 8rem;
  
  /* Container */
  --container-max: 1200px;
  --container-padding: 2rem;
  
  /* Transitions */
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --transition-fast: 200ms var(--ease-out);
  --transition-normal: 400ms var(--ease-out);
  --transition-slow: 600ms var(--ease-out);
  
  /* Border radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  --radius-xl: 24px;
}

[data-theme="light"] {
  --color-bg-primary: #FAF6F0;
  --color-bg-secondary: #F0EBE3;
  --color-bg-card: #FFFFFF;
  --color-bg-elevated: #FFFFFF;
  --color-text-primary: #1B2A4A;
  --color-text-secondary: #4A5568;
  --color-text-muted: #8A8A8A;
  --color-accent-gold: #B8963F;
  --color-accent-gold-light: #C5A55A;
  --color-border: rgba(27, 42, 74, 0.12);
  --color-border-strong: rgba(27, 42, 74, 0.25);
  --color-overlay: rgba(250, 246, 240, 0.85);
}
```

**Key design principles:**
- Gold thin-line borders as elegant dividers (inspired by letterhead gold trim)
- Generous whitespace between sections (editorial feel)
- Serif headings (Playfair Display) for literary gravitas
- Clean sans-serif body (Outfit) for readability
- Subtle fade-in animations on scroll (IntersectionObserver)
- Smooth hover states with gold accent reveals

---

### 3. Components

#### [NEW] `Header.tsx` — Premium Sticky Navigation
```
┌─────────────────────────────────────────────────┐
│  [Logo]     Home  About  Books  Podcast  Contact │
│                                    [☀/🌙 Toggle] │
└─────────────────────────────────────────────────┘
```
- **Logo**: Blue Full Logo on light mode, White Full Logo on dark mode (auto-switches via theme)
- **Nav links**: Serif font, letter-spaced, with gold underline on hover
- **Active link indicator**: Thin gold underline that slides between links
- **Scroll behavior**: Transparent at top, gains frosted-glass backdrop on scroll
- **Mobile**: Hamburger → slide-in drawer from right with full-screen overlay
- **Theme toggle**: Sun/Moon icon button in the header

#### [NEW] `Footer.tsx` — Elegant Minimal Footer
```
┌─────────────────────────────────────────────────┐
│            ── AMANAH SAAIS ──                    │
│                                                   │
│   Stories · Poetry · Reflections                  │
│                                                   │
│   [FB]  [X]  [IG]  [Substack]  [Mail]            │
│                                                   │
│   ─────── gold divider line ───────              │
│   © 2025 Amanah Saais. All rights reserved.      │
└─────────────────────────────────────────────────┘
```
- Centered layout, minimal text
- Social links as small circular icon buttons with gold border
- Gold hairline divider matching the brand's letterhead style
- Substack link preserved from existing site

#### [NEW] `BookCard.tsx` — Premium Book Display Card
```
┌─────────────────────────┐
│  ┌───────────────────┐  │
│  │                   │  │
│  │   [Book Cover]    │  │
│  │                   │  │
│  │                   │  │
│  └───────────────────┘  │
│  ── gold line ──────────│
│  Volume · Category      │
│  TITLE                  │
│  ₦15,000 (~$11.34)     │
│                         │
│  [Buy Now]  [Preview]   │
│  or "Coming Soon" badge │
└─────────────────────────┘
```
- Book cover with subtle shadow and hover lift effect (3D perspective tilt)
- Gold hairline separator between image and text
- Clean typography hierarchy
- "Buy Now" opens PurchaseModal; "Preview" links to excerpt PDF
- "Coming Soon" books get a frosted overlay badge

#### [NEW] `PurchaseModal.tsx` — Integrated Purchase Experience
```
┌──────────────────────────────────────┐
│  ✕                                    │
│  ┌──────┐                            │
│  │Cover │  Arcane du Beltah          │
│  │Image │  Island Nights — Part One  │
│  └──────┘  ₦15,000 (~$11.34)        │
│                                       │
│  ─── Choose where to buy ───         │
│                                       │
│  ┌──────────────────────────────┐    │
│  │  💳  Buy on Paystack         │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │  📦  Buy on Amazon           │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │  🛒  Buy on Selar            │    │
│  └──────────────────────────────┘    │
│                                       │
│  📄 Read sample excerpt              │
└──────────────────────────────────────┘
```
- Frosted glass modal overlay (backdrop-filter: blur)
- Book cover thumbnail on the left, details on the right
- Three purchase buttons styled as premium cards with hover animations
- Each button opens in a new tab (preserving the external link approach)
- "Read sample" link at the bottom for books with excerpt PDFs
- Smooth open/close animation

#### [NEW] `ThemeToggle.tsx` — Dark/Light Mode Switch
- Elegant animated sun/moon icon
- Persists preference in localStorage
- Smooth CSS transition between themes (no flash)

#### [NEW] `NewsletterCTA.tsx` — Substack Call-to-Action
- "Stay in the story" section encouraging Substack subscription
- Appears on the home page and can be reused elsewhere

---

### 4. Pages

#### [NEW] **Home Page** (`src/app/page.tsx`)

Layout structure:
```
┌──────────────────────────────────────────────┐
│                 [HEADER]                      │
├──────────────────────────────────────────────┤
│                                               │
│              HERO SECTION                     │
│  "Stories that stay."                         │
│  Poet · Novelist · Writer                    │
│                                               │
│  [Explore Books]  [About the Author]         │
│                                               │
├──────── gold divider ────────────────────────┤
│                                               │
│          FEATURED BOOKS (2-3 cards)           │
│  ┌─────┐  ┌─────┐  ┌─────┐                  │
│  │Bk 1 │  │Bk 2 │  │Bk 3 │                  │
│  └─────┘  └─────┘  └─────┘                  │
│                                               │
│           [View All Books →]                  │
│                                               │
├──────── gold divider ────────────────────────┤
│                                               │
│          THE AUTHOR'S PROCESS                 │
│  01 World · 02 Heart · 03 Journey            │
│                                               │
├──────── gold divider ────────────────────────┤
│                                               │
│          WEEKLY THOUGHTS / BLOG               │
│  3 journal cards with images                  │
│                                               │
├──────── gold divider ────────────────────────┤
│                                               │
│          NEWSLETTER / SUBSTACK CTA            │
│  "Stay in the story"                         │
│                                               │
├──────── gold divider ────────────────────────┤
│                                               │
│          CONTACT SECTION                      │
│  Name · Email · Message form                  │
│                                               │
├──────────────────────────────────────────────┤
│                 [FOOTER]                      │
└──────────────────────────────────────────────┘
```

**Hero Section Design:**
- Full viewport height
- Clean centered text with large serif heading ("Stories that stay.")
- Three discipline labels with gold divider dots: `Poet · Novelist · Writer`
- Two CTA buttons: ghost-outlined + filled gold
- Subtle animated golden particles or a soft gradient animation in the background
- The author's signature logo faintly watermarked in the background

**Featured Books Section:**
- Section heading with eyebrow text and gold accent line
- 3-column grid of BookCards (responsive to 2-col on tablet, 1-col on mobile)
- Staggered fade-in animation on scroll

**Process Section:**
- 3 elegant numbered cards in a row
- Gold step numbers, serif titles, body descriptions
- Fine gold border separating cards

**Blog/Journal Section:**
- 3-card grid with cover images, date labels, and hover overlay effects
- Links to About, Books, and Podcast pages

---

#### [NEW] **About Page** (`src/app/about/page.tsx`)

```
┌──────────────────────────────────────────────┐
│  PAGE BANNER: "About the Author"             │
├──────────────────────────────────────────────┤
│                                               │
│  ┌───────────┐  BIO TEXT                     │
│  │           │  A novelist, writer, and       │
│  │  Author   │  poet creating worlds that     │
│  │  Photo    │  feel close enough to touch.   │
│  │           │                                │
│  └───────────┘  [More Books →]               │
│                                               │
├──────────────────────────────────────────────┤
│                                               │
│  WRITING THEMES (5 cards)                    │
│  Story Worlds · Character Emotion ·          │
│  Faith-led Themes · Poetry & Prose ·         │
│  Reader Notes                                │
│                                               │
├──────────────────────────────────────────────┤
│                                               │
│  READER REVIEWS                              │
│  Testimonial slider with nav arrows          │
│                                               │
└──────────────────────────────────────────────┘
```

- Author photo with subtle parallax or frame effect
- Bio text in elegant serif with comfortable line-height
- Writing themes as refined cards with gold numbering
- Reader review slider with elegant quote typography

---

#### [NEW] **Books Page** (`src/app/books/page.tsx`)

```
┌──────────────────────────────────────────────┐
│  PAGE BANNER: "Books"                        │
├──────────────────────────────────────────────┤
│                                               │
│  Filter tabs: All · Available · Coming Soon  │
│                                               │
│  ┌─────┐  ┌─────┐  ┌─────┐                  │
│  │Bk 1 │  │Bk 2 │  │Bk 3 │                  │
│  └─────┘  └─────┘  └─────┘                  │
│  ┌─────┐  ┌─────┐                            │
│  │Bk 4 │  │Bk 5 │                            │
│  └─────┘  └─────┘                            │
│                                               │
└──────────────────────────────────────────────┘
```

- Clean grid of BookCards
- Optional category filter tabs (All / Available / Coming Soon)
- Staggered scroll animations

---

#### [NEW] **Book Detail Page** (`src/app/books/[slug]/page.tsx`)

```
┌──────────────────────────────────────────────┐
│  Breadcrumb: Home > Books > Part One         │
├──────────────────────────────────────────────┤
│                                               │
│  ┌──────────────┐   BOOK TITLE               │
│  │              │   Arcane du Beltah          │
│  │  Large Cover │   Island Nights — Part One  │
│  │  Image       │                             │
│  │              │   Ebook · May 25, 2025      │
│  │              │   ₦15,000 (~$11.34)         │
│  └──────────────┘                             │
│                    [Buy Now]  [Read Sample]    │
│                                               │
├──────────────────────────────────────────────┤
│                                               │
│  DESCRIPTION                                  │
│  Full book description text                   │
│                                               │
│  EXCERPT                                      │
│  Styled blockquote with the excerpt text      │
│                                               │
├──────────────────────────────────────────────┤
│                                               │
│  MORE BOOKS                                   │
│  2-3 other book cards                         │
│                                               │
└──────────────────────────────────────────────┘
```

- Dynamic routing via `[slug]` matching book `id`
- Large cover image with shadow
- Purchase buttons that trigger PurchaseModal
- Excerpt displayed in elegant blockquote
- "More Books" section at bottom

---

#### [NEW] **Podcast Page** (`src/app/podcast/page.tsx`)

```
┌──────────────────────────────────────────────┐
│  PAGE BANNER: "Podcast"                      │
│  "Stories behind the stories"                │
├──────────────────────────────────────────────┤
│                                               │
│  Episode cards (3)                            │
│  Each with image, title, summary, status     │
│                                               │
│  All marked "Coming Soon"                    │
│                                               │
└──────────────────────────────────────────────┘
```

---

#### [NEW] **Contact Section** (on Home page, also reusable)

- Clean form: Name, Email, Message
- Gold-accented input borders on focus
- Submit button with filled gold style
- Tagline: "For readers, press, and project inquiries"

---

### 5. Asset Migration

#### Copy from `Amanah-Sasis-main/public/` → `amanah-bookstore/public/images/`
```
book-one-original.webp
book-two-original.webp
hellflames-original.webp
storm-kissed-original.webp
the-she-wolf-breathes-original.webp
island-nights-book-one-mockup-fast.webp
island-nights-book-two-mockup-fast.webp
island-nights-movie-part-one-wide-fast.webp
island-nights-movie-part-two-wide-fast.webp
amanah-saais-author-fast.webp
amanah-signature-logo.webp
amanah-monogram-icon.png
```

#### Copy from `AMANAH SAAIS BRAND ASSET/PNG/` → `amanah-bookstore/public/logos/`
```
Blue Full Logo Transparent.png
White Full Logo Transparent.png
Blue Icon Transparent.png
```

#### Copy from `Amanah-Sasis-main/public/excerpts/` → `amanah-bookstore/public/excerpts/`
```
arcane-du-beltah-book-one-excerpt.pdf
arcane-du-beltah-book-two-excerpt.pdf
```

#### Copy from `Amanah-Sasis-main/public/fonts/` → `amanah-bookstore/public/fonts/`
```
melodrama/Melodrama-Variable.woff2
```

---

### 6. Data Layer

#### [NEW] `src/data/catalogue.ts`

Port the existing `catalogue.mjs` to TypeScript with proper typing:

```typescript
export interface Book {
  id: string;
  href: string;
  volume: string;
  category: string;
  date: string;
  image: string;
  title: string;
  subtitle: string;
  description: string;
  excerpt: string;
  pdf: string;
  amazonUrl: string;
  paystackUrl: string;
  selarUrl?: string;
  comingSoon: boolean;
}

export const books: Book[] = [
  // ... same data, with image paths updated to /images/
];

export const PRICE = '₦15,000';
export const USD_PRICE = 'approx. $11.34';
```

---

### 7. Key Animations & Interactions

| Element | Animation |
|---|---|
| **Page load** | Staggered fade-up of hero text elements |
| **Scroll reveal** | Cards and sections fade-in + translate-up with IntersectionObserver |
| **Book card hover** | Subtle lift (translateY) + shadow deepening + gold border glow |
| **Nav links hover** | Gold underline slides in from left |
| **Header scroll** | Transparent → frosted glass transition |
| **Theme toggle** | Smooth CSS variable transition (300ms) |
| **Purchase modal** | Fade-in overlay + scale-up modal |
| **Buttons** | Fill animation on hover (border fills with gold) |
| **Gold dividers** | Animated reveal on scroll (width expands from center) |

---

### 8. Responsive Breakpoints

```css
/* Mobile first */
/* sm: 640px  — Two-column grids */
/* md: 768px  — Tablet layouts */
/* lg: 1024px — Desktop layouts */
/* xl: 1280px — Wide desktop */
```

---

### 9. SEO Implementation

Each page will include:
- Descriptive `<title>` tags
- `<meta name="description">` with compelling summaries
- Open Graph tags for social sharing
- Proper heading hierarchy (single `<h1>` per page)
- Semantic HTML5 elements
- Image alt text for all visuals
- Favicon from brand icon

---

## Implementation Order

```mermaid
flowchart TD
    A[1. Scaffold Next.js Project] --> B[2. Copy Assets]
    B --> C[3. Create Data Layer]
    C --> D[4. Build globals.css Design System]
    D --> E[5. Build ThemeContext]
    E --> F[6. Build Header Component]
    F --> G[7. Build Footer Component]
    G --> H[8. Build BookCard Component]
    H --> I[9. Build PurchaseModal Component]
    I --> J[10. Build Home Page]
    J --> K[11. Build About Page]
    K --> L[12. Build Books Listing Page]
    L --> M[13. Build Book Detail Page]
    M --> N[14. Build Podcast Page]
    N --> O[15. Build Contact Section]
    O --> P[16. Polish Animations & Responsiveness]
    P --> Q[17. Test & Verify]
```

---

## Verification Plan

### Automated Tests
```bash
# Build verification (no TypeScript errors)
npm run build

# Lint check
npm run lint

# Dev server startup
npm run dev
```

### Manual Verification
1. **Visual**: Open each page in browser and verify:
   - Brand colors match (navy, cream, gold)
   - Logo displays correctly in both themes
   - Typography is elegant and readable
   - Generous whitespace throughout
   
2. **Dark/Light Mode**: Toggle between themes on every page
   - No flash of wrong theme on load
   - All elements adapt correctly
   - Logo swaps between blue and white variants
   
3. **Responsive**: Test at 375px, 768px, 1024px, 1440px
   - Mobile nav hamburger works
   - Book grid adapts column count
   - Text remains readable
   
4. **Purchase Flow**: Click "Buy Now" on each available book
   - Modal opens smoothly
   - All three purchase links work (open in new tab)
   - Modal closes on backdrop click and ✕ button
   
5. **Navigation**: Test all links between pages
   - Header links navigate correctly
   - Breadcrumbs work on detail pages
   - Book cards link to correct detail pages
   
6. **Performance**: Check that images use `loading="lazy"` where appropriate

7. **SEO**: Inspect each page for correct title, meta description, and heading hierarchy
