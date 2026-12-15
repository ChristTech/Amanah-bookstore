'use client';

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  books as defaultBooks,
  defaultBlogPosts,
  DEFAULT_STORE_SETTINGS,
  podcastEpisodes as defaultPodcasts,
  type AdminInvite,
  type BlogPost,
  type Book,
  type DiscountCode,
  type PodcastEpisode,
  type ReaderInquiry,
  type StoreSettings,
} from '@/data/catalogue';
import {
  calculateUsdFromNgn,
  isValidAdminEmail,
  normalizeAdminEmail,
  normalizePromoCode,
  sanitizeMediaUrl,
  slugifyId,
} from './pricing';

export { isValidAdminEmail, normalizeAdminEmail };

function clampNumber(val: number, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function mapDocToBook(id: string, data: Record<string, unknown>): Book {
  const safeId = typeof data.id === 'string' && data.id ? data.id : id;
  return {
    id: safeId,
    href: `/books/${safeId}`,
    title: typeof data.title === 'string' ? data.title : 'Untitled Book',
    subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
    volume: typeof data.volume === 'string' ? data.volume : 'Volume',
    category: typeof data.category === 'string' ? data.category : 'Ebook',
    date: typeof data.date === 'string' ? data.date : '',
    image: sanitizeMediaUrl(typeof data.image === 'string' ? data.image : '') || '/book-one-original.webp',
    mockupImage: sanitizeMediaUrl(typeof data.mockupImage === 'string' ? data.mockupImage : ''),
    wideBannerImage: sanitizeMediaUrl(typeof data.wideBannerImage === 'string' ? data.wideBannerImage : ''),
    description: typeof data.description === 'string' ? data.description : '',
    excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
    pdf: sanitizeMediaUrl(typeof data.pdf === 'string' ? data.pdf : ''),
    amazonUrl: sanitizeMediaUrl(typeof data.amazonUrl === 'string' ? data.amazonUrl : ''),
    paystackUrl: sanitizeMediaUrl(typeof data.paystackUrl === 'string' ? data.paystackUrl : ''),
    selarUrl: sanitizeMediaUrl(typeof data.selarUrl === 'string' ? data.selarUrl : ''),
    comingSoon: Boolean(data.comingSoon),
    published: data.published !== false,
    priceNgn: typeof data.priceNgn === 'number' ? data.priceNgn : DEFAULT_STORE_SETTINGS.defaultPriceNgn,
    priceUsd: typeof data.priceUsd === 'number' ? data.priceUsd : DEFAULT_STORE_SETTINGS.defaultPriceUsd,
    discountPercent: typeof data.discountPercent === 'number' ? data.discountPercent : 0,
    discountLabel: typeof data.discountLabel === 'string' ? data.discountLabel : '',
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
  };
}

function mapDocToPodcast(id: string, data: Record<string, unknown>): PodcastEpisode {
  const safeId = typeof data.id === 'string' && data.id ? data.id : id;
  return {
    id: safeId,
    label: typeof data.label === 'string' ? data.label : 'Episode',
    title: typeof data.title === 'string' ? data.title : 'Untitled Episode',
    summary: typeof data.summary === 'string' ? data.summary : '',
    status:
      data.status === 'Published' || data.status === 'Coming soon' || data.status === 'In planning'
        ? data.status
        : 'Coming soon',
    image:
      sanitizeMediaUrl(typeof data.image === 'string' ? data.image : '') ||
      '/island-nights-movie-part-one-wide-fast.webp',
    audioUrl: sanitizeMediaUrl(typeof data.audioUrl === 'string' ? data.audioUrl : ''),
    duration: typeof data.duration === 'string' ? data.duration : '',
    script: typeof data.script === 'string' ? data.script : '',
    published: data.published !== false,
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
  };
}

function mapDocToDiscount(id: string, data: Record<string, unknown>): DiscountCode {
  return {
    id: typeof data.id === 'string' && data.id ? data.id : id,
    code: typeof data.code === 'string' ? data.code : '',
    title: typeof data.title === 'string' ? data.title : '',
    type: data.type === 'fixed_ngn' ? 'fixed_ngn' : 'percent',
    value: typeof data.value === 'number' ? data.value : 10,
    appliesTo: typeof data.appliesTo === 'string' && data.appliesTo ? data.appliesTo : 'all',
    active: Boolean(data.active),
    expiresAt: typeof data.expiresAt === 'string' ? data.expiresAt : '',
  };
}

function mapDocToSettings(data: Record<string, unknown>): StoreSettings {
  return {
    defaultPriceNgn:
      typeof data.defaultPriceNgn === 'number'
        ? data.defaultPriceNgn
        : DEFAULT_STORE_SETTINGS.defaultPriceNgn,
    defaultPriceUsd:
      typeof data.defaultPriceUsd === 'number'
        ? data.defaultPriceUsd
        : DEFAULT_STORE_SETTINGS.defaultPriceUsd,
    ngnPerUsdRate:
      typeof data.ngnPerUsdRate === 'number'
        ? data.ngnPerUsdRate
        : DEFAULT_STORE_SETTINGS.ngnPerUsdRate,
    globalDiscountPercent:
      typeof data.globalDiscountPercent === 'number' ? data.globalDiscountPercent : 0,
    globalDiscountLabel:
      typeof data.globalDiscountLabel === 'string' ? data.globalDiscountLabel : '',
    announcementText: typeof data.announcementText === 'string' ? data.announcementText : '',
    announcementActive: Boolean(data.announcementActive),
  };
}

function mapDocToInquiry(id: string, data: Record<string, unknown>): ReaderInquiry {
  const createdAt = data.createdAt;
  let createdAtMs: number | undefined;
  if (createdAt instanceof Timestamp) {
    createdAtMs = createdAt.toMillis();
  }
  return {
    id,
    name: typeof data.name === 'string' ? data.name : '',
    email: typeof data.email === 'string' ? data.email : '',
    message: typeof data.message === 'string' ? data.message : '',
    status:
      data.status === 'read' || data.status === 'replied' ? data.status : 'new',
    createdAtMs,
  };
}

function mapDocToBlogPost(id: string, data: Record<string, unknown>): BlogPost {
  const safeId = typeof data.id === 'string' && data.id ? data.id : id;
  return {
    id: safeId,
    title: typeof data.title === 'string' ? data.title : 'Untitled Post',
    category: typeof data.category === 'string' ? data.category : 'Reflections',
    date: typeof data.date === 'string' ? data.date : '',
    excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
    content: typeof data.content === 'string' ? data.content : '',
    image:
      sanitizeMediaUrl(typeof data.image === 'string' ? data.image : '') ||
      '/optimized/island-nights-part-one-wide.webp',
    readTime: typeof data.readTime === 'string' ? data.readTime : '',
    externalUrl: sanitizeMediaUrl(
      typeof data.externalUrl === 'string' ? data.externalUrl : ''
    ),
    published: data.published !== false,
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
  };
}

function mapDocToAdminInvite(id: string, data: Record<string, unknown>): AdminInvite {
  const createdAt = data.createdAt;
  let createdAtMs: number | undefined;
  if (createdAt instanceof Timestamp) {
    createdAtMs = createdAt.toMillis();
  }
  const rawRole = data.role;
  const role: 'Author' | 'Editor' | 'Admin' =
    rawRole === 'Editor' || rawRole === 'Admin' ? rawRole : 'Author';
  return {
    email: typeof data.email === 'string' && data.email ? data.email : id,
    name: typeof data.name === 'string' ? data.name : '',
    role,
    addedBy: typeof data.addedBy === 'string' ? data.addedBy : '',
    createdAtMs,
  };
}


// === Public Storefront Reads ===

function isPublicFallbackError(error: unknown): boolean {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? (error as { code?: unknown }).code
      : undefined;
  const code = typeof rawCode === 'string' ? rawCode.toLowerCase() : '';
  const message =
    error instanceof Error ? error.message.toLowerCase() : typeof error === 'string' ? error.toLowerCase() : '';

  return (
    code.includes('unavailable') ||
    code.includes('failed-precondition') ||
    code.includes('not-found') ||
    code.includes('permission-denied') ||
    message.includes('client is offline') ||
    message.includes('could not reach cloud firestore') ||
    message.includes('database')
  );
}

export async function fetchPublicBooks(): Promise<Book[]> {
  try {
    const q = query(collection(db, 'books'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToBook(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    if (isPublicFallbackError(error)) return [];
    handleFirestoreError(error, OperationType.LIST, 'books');
  }
}

export async function fetchPublicPodcasts(): Promise<PodcastEpisode[]> {
  try {
    const q = query(collection(db, 'podcasts'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToPodcast(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    if (isPublicFallbackError(error)) return [];
    handleFirestoreError(error, OperationType.LIST, 'podcasts');
  }
}

export async function fetchPublicBlogPosts(): Promise<BlogPost[]> {
  try {
    const q = query(collection(db, 'blogPosts'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToBlogPost(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    if (isPublicFallbackError(error)) return [];
    handleFirestoreError(error, OperationType.LIST, 'blogPosts');
  }
}

export async function fetchActiveDiscounts(): Promise<DiscountCode[]> {
  try {
    const q = query(collection(db, 'discounts'), where('active', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToDiscount(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    if (isPublicFallbackError(error)) return [];
    handleFirestoreError(error, OperationType.LIST, 'discounts');
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (!snap.exists()) return null;
    return mapDocToSettings(snap.data() as Record<string, unknown>);
  } catch (error) {
    if (isPublicFallbackError(error)) return null;
    handleFirestoreError(error, OperationType.GET, 'settings/store');
  }
}

// === Admin Studio Reads ===

export async function fetchAllBooksAdmin(): Promise<Book[]> {
  try {
    const q = query(collection(db, 'books'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToBook(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'books');
  }
}

export async function fetchAllPodcastsAdmin(): Promise<PodcastEpisode[]> {
  try {
    const q = query(collection(db, 'podcasts'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToPodcast(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'podcasts');
  }
}

export async function fetchAllDiscountsAdmin(): Promise<DiscountCode[]> {
  try {
    const q = query(collection(db, 'discounts'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToDiscount(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'discounts');
  }
}

export async function fetchInquiriesAdmin(): Promise<ReaderInquiry[]> {
  try {
    const q = query(collection(db, 'inquiries'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToInquiry(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function fetchAllBlogPostsAdmin(): Promise<BlogPost[]> {
  try {
    const q = query(collection(db, 'blogPosts'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToBlogPost(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogPosts');
  }
}

export async function fetchAdminInvites(): Promise<AdminInvite[]> {
  try {
    const q = query(collection(db, 'adminInvites'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToAdminInvite(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'adminInvites');
  }
}

export function isFirestorePermissionError(error: unknown): boolean {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? (error as { code?: unknown }).code
      : undefined;
  const code = typeof rawCode === 'string' ? rawCode.toLowerCase() : '';
  const message =
    error instanceof Error
      ? error.message.toLowerCase()
      : typeof error === 'string'
        ? error.toLowerCase()
        : '';

  return (
    code.includes('permission-denied') ||
    message.includes('missing or insufficient permissions') ||
    message.includes('permission-denied')
  );
}

export interface AdminStudioBundleResult {
  books: Book[];
  podcasts: PodcastEpisode[];
  blogPosts: BlogPost[];
  discounts: DiscountCode[];
  inquiries: ReaderInquiry[];
  invites: AdminInvite[];
  permissionDenied: boolean;
  errorMessage: string | null;
}

/**
 * Loads all Author Studio collections with a single upfront access check so that
 * when an external Firebase project's Firestore rules have not been published yet,
 * the UI shows clear setup guidance instead of firing six concurrent errors.
 */
export async function fetchAdminStudioBundle(): Promise<AdminStudioBundleResult> {
  const empty: AdminStudioBundleResult = {
    books: [],
    podcasts: [],
    blogPosts: [],
    discounts: [],
    inquiries: [],
    invites: [],
    permissionDenied: false,
    errorMessage: null,
  };

  try {
    const booksSnap = await getDocs(query(collection(db, 'books'), limit(100)));
    const books = booksSnap.docs
      .map((d) => mapDocToBook(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    const [podcastsSnap, postsSnap, discountsSnap, inquiriesSnap, invitesSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'podcasts'), limit(100))),
        getDocs(query(collection(db, 'blogPosts'), limit(100))),
        getDocs(query(collection(db, 'discounts'), limit(100))),
        getDocs(query(collection(db, 'inquiries'), limit(100))),
        getDocs(query(collection(db, 'adminInvites'), limit(50))),
      ]);

    return {
      books,
      podcasts: podcastsSnap.docs
        .map((d) => mapDocToPodcast(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      blogPosts: postsSnap.docs
        .map((d) => mapDocToBlogPost(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      discounts: discountsSnap.docs.map((d) =>
        mapDocToDiscount(d.id, d.data() as Record<string, unknown>)
      ),
      inquiries: inquiriesSnap.docs
        .map((d) => mapDocToInquiry(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)),
      invites: invitesSnap.docs
        .map((d) => mapDocToAdminInvite(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)),
      permissionDenied: false,
      errorMessage: null,
    };
  } catch (error) {
    if (isFirestorePermissionError(error)) {
      return {
        ...empty,
        permissionDenied: true,
        errorMessage:
          'Firestore denied access to Author Studio collections. Publish the project’s firestore.rules to your Firebase database to unlock Author Studio.',
      };
    }

    return {
      ...empty,
      errorMessage:
        error instanceof Error
          ? error.message
          : 'Unable to load Author Studio data from Firestore right now.',
    };
  }
}

// === Admin Studio Writes ===

export interface BookWriteInput {
  id: string;
  title: string;
  subtitle: string;
  volume: string;
  category: string;
  date: string;
  image: string;
  mockupImage?: string;
  wideBannerImage?: string;
  description: string;
  excerpt: string;
  pdf: string;
  amazonUrl: string;
  paystackUrl: string;
  selarUrl: string;
  comingSoon: boolean;
  published: boolean;
  priceNgn: number;
  priceUsd: number;
  discountPercent: number;
  discountLabel: string;
  sortOrder: number;
}

export async function saveBook(input: BookWriteInput, isExistingDoc: boolean): Promise<string> {
  const safeId = slugifyId(input.id || input.title, 128);
  const safeImage = sanitizeMediaUrl(input.image);
  if (!safeImage) {
    throw new Error('Please provide a valid cover image path (/...) or HTTPS URL.');
  }

  const mutableFields = {
    title: input.title.trim().slice(0, 160),
    subtitle: input.subtitle.trim().slice(0, 120),
    volume: (input.volume.trim() || 'Book').slice(0, 80),
    category: (input.category.trim() || 'Novel').slice(0, 60),
    date: input.date.trim().slice(0, 40),
    image: safeImage.slice(0, 500),
    mockupImage: sanitizeMediaUrl(input.mockupImage || '').slice(0, 500),
    wideBannerImage: sanitizeMediaUrl(input.wideBannerImage || '').slice(0, 500),
    description: input.description.trim().slice(0, 6000),
    excerpt: input.excerpt.trim().slice(0, 4000),
    pdf: sanitizeMediaUrl(input.pdf).slice(0, 500),
    amazonUrl: sanitizeMediaUrl(input.amazonUrl).slice(0, 1000),
    paystackUrl: sanitizeMediaUrl(input.paystackUrl).slice(0, 1000),
    selarUrl: sanitizeMediaUrl(input.selarUrl).slice(0, 1000),
    comingSoon: Boolean(input.comingSoon),
    published: Boolean(input.published),
    priceNgn: Math.round(clampNumber(input.priceNgn, 0, 10000000, 15000)),
    priceUsd: Math.round(clampNumber(input.priceUsd, 0, 10000, 11.34) * 100) / 100,
    discountPercent: Math.round(clampNumber(input.discountPercent, 0, 95, 0)),
    discountLabel: input.discountLabel.trim().slice(0, 60),
    sortOrder: Math.round(clampNumber(input.sortOrder, 0, 9999, 0)),
  };

  if (!mutableFields.title || !mutableFields.description) {
    throw new Error('Book title and description are required.');
  }

  const ref = doc(db, 'books', safeId);
  try {
    if (isExistingDoc) {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        ...mutableFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(
      error,
      isExistingDoc ? OperationType.UPDATE : OperationType.CREATE,
      `books/${safeId}`
    );
  }
}

export async function deleteBook(bookId: string): Promise<void> {
  const safeId = slugifyId(bookId, 128);
  try {
    await deleteDoc(doc(db, 'books', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `books/${safeId}`);
  }
}

export interface PodcastWriteInput {
  id: string;
  label: string;
  title: string;
  summary: string;
  status: 'Published' | 'Coming soon' | 'In planning';
  image: string;
  audioUrl: string;
  duration: string;
  script?: string;
  published: boolean;
  sortOrder: number;
}

export async function savePodcastEpisode(
  input: PodcastWriteInput,
  isExistingDoc: boolean
): Promise<string> {
  const safeId = slugifyId(input.id || input.title, 128);
  const safeImage = sanitizeMediaUrl(input.image);
  if (!safeImage) {
    throw new Error('Please provide a valid episode artwork path (/...) or HTTPS URL.');
  }

  const mutableFields = {
    label: (input.label.trim() || 'Episode').slice(0, 40),
    title: input.title.trim().slice(0, 160),
    summary: input.summary.trim().slice(0, 2000),
    status:
      input.status === 'Published' || input.status === 'In planning'
        ? input.status
        : ('Coming soon' as const),
    image: safeImage.slice(0, 500),
    audioUrl: sanitizeMediaUrl(input.audioUrl).slice(0, 1000),
    duration: input.duration.trim().slice(0, 30),
    script: (input.script || '').trim().slice(0, 40000),
    published: Boolean(input.published),
    sortOrder: Math.round(clampNumber(input.sortOrder, 0, 9999, 0)),
  };

  if (!mutableFields.title || !mutableFields.summary) {
    throw new Error('Episode title and summary are required.');
  }

  const ref = doc(db, 'podcasts', safeId);
  try {
    if (isExistingDoc) {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        ...mutableFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(
      error,
      isExistingDoc ? OperationType.UPDATE : OperationType.CREATE,
      `podcasts/${safeId}`
    );
  }
}

export async function deletePodcastEpisode(episodeId: string): Promise<void> {
  const safeId = slugifyId(episodeId, 128);
  try {
    await deleteDoc(doc(db, 'podcasts', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `podcasts/${safeId}`);
  }
}

export interface DiscountWriteInput {
  id: string;
  code: string;
  title: string;
  type: 'percent' | 'fixed_ngn';
  value: number;
  appliesTo: string;
  active: boolean;
  expiresAt: string;
}

export async function saveDiscountCode(
  input: DiscountWriteInput,
  isExistingDoc: boolean
): Promise<string> {
  const normalizedCode = normalizePromoCode(input.code);
  if (normalizedCode.length < 2) {
    throw new Error('Discount code must be at least 2 alphanumeric characters.');
  }
  const safeId = slugifyId(input.id || normalizedCode.toLowerCase(), 64);
  const type = input.type === 'fixed_ngn' ? 'fixed_ngn' : 'percent';
  const value =
    type === 'percent'
      ? Math.round(clampNumber(input.value, 1, 95, 10))
      : Math.round(clampNumber(input.value, 1, 1000000, 1000));

  const mutableFields = {
    code: normalizedCode,
    title: input.title.trim().slice(0, 120),
    type,
    value,
    appliesTo: slugifyId(input.appliesTo || 'all', 128),
    active: Boolean(input.active),
    expiresAt: input.expiresAt.trim().slice(0, 30),
  };

  if (!mutableFields.title) {
    throw new Error('Discount title is required.');
  }

  const ref = doc(db, 'discounts', safeId);
  try {
    if (isExistingDoc) {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        ...mutableFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(
      error,
      isExistingDoc ? OperationType.UPDATE : OperationType.CREATE,
      `discounts/${safeId}`
    );
  }
}

export async function deleteDiscountCode(discountId: string): Promise<void> {
  const safeId = slugifyId(discountId, 64);
  try {
    await deleteDoc(doc(db, 'discounts', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `discounts/${safeId}`);
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const defaultPriceNgn = Math.round(clampNumber(settings.defaultPriceNgn, 0, 10000000, 15000));
  const ngnPerUsdRate = Math.round(clampNumber(settings.ngnPerUsdRate, 1, 100000, 1322.75) * 100) / 100;
  const defaultPriceUsd =
    settings.defaultPriceUsd > 0
      ? Math.round(clampNumber(settings.defaultPriceUsd, 0, 10000, 11.34) * 100) / 100
      : calculateUsdFromNgn(defaultPriceNgn, ngnPerUsdRate);

  const payload = {
    defaultPriceNgn,
    defaultPriceUsd,
    ngnPerUsdRate,
    globalDiscountPercent: Math.round(clampNumber(settings.globalDiscountPercent, 0, 95, 0)),
    globalDiscountLabel: settings.globalDiscountLabel.trim().slice(0, 80),
    announcementText: settings.announcementText.trim().slice(0, 220),
    announcementActive: Boolean(settings.announcementActive),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'store'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/store');
  }
}

export async function applyPriceToAllBooks(
  bookIds: string[],
  priceNgn: number,
  priceUsd: number
): Promise<void> {
  if (bookIds.length === 0) return;
  const safeNgn = Math.round(clampNumber(priceNgn, 0, 10000000, 15000));
  const safeUsd = Math.round(clampNumber(priceUsd, 0, 10000, 11.34) * 100) / 100;
  const batch = writeBatch(db);
  for (const id of bookIds) {
    batch.update(doc(db, 'books', id), {
      priceNgn: safeNgn,
      priceUsd: safeUsd,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'books');
  }
}

export async function seedDefaultCatalogueToFirestore(): Promise<{
  booksSeeded: number;
  podcastsSeeded: number;
  blogPostsSeeded: number;
}> {
  const existingBooks = await fetchAllBooksAdmin();
  const existingBookIds = new Set(existingBooks.map((b) => b.id));
  const existingPodcasts = await fetchAllPodcastsAdmin();
  const existingPodcastIds = new Set(existingPodcasts.map((p) => p.id));
  const existingPosts = await fetchAllBlogPostsAdmin();
  const existingPostIds = new Set(existingPosts.map((p) => p.id));

  const batch = writeBatch(db);
  let booksSeeded = 0;
  let podcastsSeeded = 0;
  let blogPostsSeeded = 0;

  defaultBooks.forEach((book, index) => {
    if (existingBookIds.has(book.id)) return;
    booksSeeded += 1;
    batch.set(doc(db, 'books', book.id), {
      id: book.id,
      title: book.title.slice(0, 160),
      subtitle: (book.subtitle || '').slice(0, 120),
      volume: book.volume.slice(0, 80),
      category: book.category.slice(0, 60),
      date: (book.date || '').slice(0, 40),
      image: book.image.slice(0, 500),
      mockupImage: (book.mockupImage || '').slice(0, 500),
      wideBannerImage: (book.wideBannerImage || '').slice(0, 500),
      description: book.description.slice(0, 6000),
      excerpt: (book.excerpt || '').slice(0, 4000),
      pdf: (book.pdf || '').slice(0, 500),
      amazonUrl: (book.amazonUrl || '').slice(0, 1000),
      paystackUrl: (book.paystackUrl || '').slice(0, 1000),
      selarUrl: (book.selarUrl || '').slice(0, 1000),
      comingSoon: Boolean(book.comingSoon),
      published: true,
      priceNgn: DEFAULT_STORE_SETTINGS.defaultPriceNgn,
      priceUsd: DEFAULT_STORE_SETTINGS.defaultPriceUsd,
      discountPercent: 0,
      discountLabel: '',
      sortOrder: index,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  defaultPodcasts.forEach((ep, index) => {
    if (existingPodcastIds.has(ep.id)) return;
    podcastsSeeded += 1;
    batch.set(doc(db, 'podcasts', ep.id), {
      id: ep.id,
      label: ep.label.slice(0, 40),
      title: ep.title.slice(0, 160),
      summary: ep.summary.slice(0, 2000),
      status:
        ep.status === 'Published' || ep.status === 'In planning'
          ? ep.status
          : 'Coming soon',
      image: ep.image.slice(0, 500),
      audioUrl: '',
      duration: '',
      script: (ep.script || '').slice(0, 40000),
      published: true,
      sortOrder: index,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  defaultBlogPosts.forEach((post, index) => {
    if (existingPostIds.has(post.id)) return;
    blogPostsSeeded += 1;
    batch.set(doc(db, 'blogPosts', post.id), {
      id: post.id,
      title: post.title.slice(0, 160),
      category: post.category.slice(0, 40),
      date: (post.date || '').slice(0, 40),
      excerpt: post.excerpt.slice(0, 500),
      content: post.content.slice(0, 15000),
      image: post.image.slice(0, 500),
      readTime: (post.readTime || '').slice(0, 30),
      externalUrl: (post.externalUrl || '').slice(0, 1000),
      published: true,
      sortOrder: index,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  const existingSettings = await fetchStoreSettings();
  if (!existingSettings) {
    batch.set(doc(db, 'settings', 'store'), {
      ...DEFAULT_STORE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return { booksSeeded, podcastsSeeded, blogPostsSeeded };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalogue-seed');
  }
}

// === Blog Posts Writes ===

export interface BlogPostWriteInput {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
  image: string;
  readTime: string;
  externalUrl: string;
  published: boolean;
  sortOrder: number;
}

export async function saveBlogPost(
  input: BlogPostWriteInput,
  isExistingDoc: boolean
): Promise<string> {
  const safeId = slugifyId(input.id || input.title, 128);
  const safeImage = sanitizeMediaUrl(input.image);
  if (!safeImage) {
    throw new Error('Please provide a valid cover image path (/...) or HTTPS URL.');
  }

  const mutableFields = {
    title: input.title.trim().slice(0, 160),
    category: (input.category.trim() || 'Reflections').slice(0, 40),
    date: input.date.trim().slice(0, 40),
    excerpt: input.excerpt.trim().slice(0, 500),
    content: input.content.trim().slice(0, 15000),
    image: safeImage.slice(0, 500),
    readTime: input.readTime.trim().slice(0, 30),
    externalUrl: sanitizeMediaUrl(input.externalUrl).slice(0, 1000),
    published: Boolean(input.published),
    sortOrder: Math.round(clampNumber(input.sortOrder, 0, 9999, 0)),
  };

  if (!mutableFields.title || !mutableFields.excerpt || !mutableFields.content) {
    throw new Error('Post title, excerpt, and article content are required.');
  }

  const ref = doc(db, 'blogPosts', safeId);
  try {
    if (isExistingDoc) {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        ...mutableFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(
      error,
      isExistingDoc ? OperationType.UPDATE : OperationType.CREATE,
      `blogPosts/${safeId}`
    );
  }
}

export async function deleteBlogPost(postId: string): Promise<void> {
  const safeId = slugifyId(postId, 128);
  try {
    await deleteDoc(doc(db, 'blogPosts', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogPosts/${safeId}`);
  }
}

// === Studio Admin Invites (Email-Keyed Access) ===

export async function addAdminInvite(input: {
  email: string;
  name: string;
  role: 'Author' | 'Editor' | 'Admin';
  addedByUid: string;
}): Promise<string> {
  const email = normalizeAdminEmail(input.email);
  if (!isValidAdminEmail(email)) {
    throw new Error('Please enter a valid Google email address (e.g., author@gmail.com).');
  }
  const role: 'Author' | 'Editor' | 'Admin' =
    input.role === 'Editor' || input.role === 'Admin' ? input.role : 'Author';
  const name = input.name.trim().slice(0, 100);
  const addedBy = input.addedByUid.trim().slice(0, 128);
  if (!addedBy) {
    throw new Error('Unable to verify current administrator session.');
  }

  try {
    await setDoc(doc(db, 'adminInvites', email), {
      email,
      name,
      role,
      addedBy,
      createdAt: serverTimestamp(),
    });
    return email;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `adminInvites/${email}`);
  }
}

export async function removeAdminInvite(email: string): Promise<void> {
  const normalized = normalizeAdminEmail(email);
  if (!isValidAdminEmail(normalized)) {
    throw new Error('Invalid administrator email address.');
  }
  try {
    await deleteDoc(doc(db, 'adminInvites', normalized));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `adminInvites/${normalized}`);
  }
}

// === Reader Inquiries (Public Create, Admin Manage) ===

export async function submitReaderInquiry(input: {
  name: string;
  email: string;
  message: string;
}): Promise<string> {
  const name = input.name.trim().slice(0, 120);
  const email = input.email.trim().slice(0, 200);
  const message = input.message.trim().slice(0, 3000);

  if (!name) throw new Error('Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!message) throw new Error('Please enter a message before submitting.');

  const randomPart = Math.random().toString(36).slice(2, 8);
  const inquiryId = `inq-${Date.now()}-${randomPart}`;

  try {
    await setDoc(doc(db, 'inquiries', inquiryId), {
      name,
      email,
      message,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${inquiryId}`);
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: 'new' | 'read' | 'replied'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${inquiryId}`);
  }
}
