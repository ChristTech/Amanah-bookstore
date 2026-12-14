'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import type { User } from 'firebase/auth';
import {
  books as defaultBooks,
  defaultBlogPosts,
  DEFAULT_STORE_SETTINGS,
  podcastEpisodes as defaultPodcasts,
  type BlogPost,
  type Book,
  type DiscountCode,
  type PodcastEpisode,
  type StoreSettings,
} from '@/data/catalogue';

interface CatalogueContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
  books: Book[];
  podcasts: PodcastEpisode[];
  blogPosts: BlogPost[];
  activeDiscounts: DiscountCode[];
  storeSettings: StoreSettings;
  loadingCatalogue: boolean;
  hasLiveBooks: boolean;
  hasLivePodcasts: boolean;
  hasLiveBlogPosts: boolean;
  refreshCatalogue: () => Promise<void>;
  getBookById: (slug: string) => Book | undefined;
  getBlogPostById: (slug: string) => BlogPost | undefined;
}

interface CachedCataloguePayload {
  updatedAt: number;
  books: Book[];
  podcasts: PodcastEpisode[];
  blogPosts: BlogPost[];
  activeDiscounts: DiscountCode[];
  storeSettings: StoreSettings;
  hasLiveBooks: boolean;
  hasLivePodcasts: boolean;
  hasLiveBlogPosts: boolean;
}

const CATALOGUE_CACHE_KEY = 'amanah-catalogue-cache-v2';
const CATALOGUE_CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours
const cacheListeners = new Set<() => void>();
let lastRawCache: string | null = null;
let lastParsedCache: CachedCataloguePayload | null = null;

const CatalogueContext = createContext<CatalogueContextValue | undefined>(undefined);

function subscribeCatalogueCache(callback: () => void) {
  cacheListeners.add(callback);
  return () => {
    cacheListeners.delete(callback);
  };
}

function getClientCatalogueCacheSnapshot(): CachedCataloguePayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CATALOGUE_CACHE_KEY);
    if (!raw) {
      lastRawCache = null;
      lastParsedCache = null;
      return null;
    }
    if (raw === lastRawCache) return lastParsedCache;

    const parsed = JSON.parse(raw) as Partial<CachedCataloguePayload>;
    if (
      typeof parsed.updatedAt !== 'number' ||
      Date.now() - parsed.updatedAt > CATALOGUE_CACHE_TTL_MS ||
      !Array.isArray(parsed.books) ||
      !Array.isArray(parsed.podcasts)
    ) {
      lastRawCache = raw;
      lastParsedCache = null;
      return null;
    }

    lastRawCache = raw;
    lastParsedCache = {
      updatedAt: parsed.updatedAt,
      books: parsed.books,
      podcasts: parsed.podcasts,
      blogPosts: Array.isArray(parsed.blogPosts)
        ? parsed.blogPosts
        : defaultBlogPosts,
      activeDiscounts: Array.isArray(parsed.activeDiscounts)
        ? parsed.activeDiscounts
        : [],
      storeSettings: parsed.storeSettings ?? DEFAULT_STORE_SETTINGS,
      hasLiveBooks: Boolean(parsed.hasLiveBooks),
      hasLivePodcasts: Boolean(parsed.hasLivePodcasts),
      hasLiveBlogPosts: Boolean(parsed.hasLiveBlogPosts),
    };
    return lastParsedCache;
  } catch {
    return null;
  }
}

function getServerCatalogueCacheSnapshot(): CachedCataloguePayload | null {
  return null;
}

function writeCachedCatalogue(payload: CachedCataloguePayload) {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(payload);
    window.localStorage.setItem(CATALOGUE_CACHE_KEY, serialized);
    lastRawCache = serialized;
    lastParsedCache = payload;
    cacheListeners.forEach((listener) => listener());
  } catch {
    // ignore quota or privacy storage errors
  }
}

async function fetchAllPublicCatalogue(): Promise<CachedCataloguePayload> {
  const repo = await import('@/lib/studioRepository');
  const [liveBooks, livePodcasts, liveBlogPosts, liveDiscounts, liveSettings] =
    await Promise.all([
      repo.fetchPublicBooks().catch(() => []),
      repo.fetchPublicPodcasts().catch(() => []),
      repo.fetchPublicBlogPosts().catch(() => []),
      repo.fetchActiveDiscounts().catch(() => []),
      repo.fetchStoreSettings().catch(() => null),
    ]);

  return {
    updatedAt: Date.now(),
    books: liveBooks.length > 0 ? liveBooks : defaultBooks,
    podcasts: livePodcasts.length > 0 ? livePodcasts : defaultPodcasts,
    blogPosts: liveBlogPosts.length > 0 ? liveBlogPosts : defaultBlogPosts,
    activeDiscounts: liveDiscounts,
    storeSettings: liveSettings ?? DEFAULT_STORE_SETTINGS,
    hasLiveBooks: liveBooks.length > 0,
    hasLivePodcasts: livePodcasts.length > 0,
    hasLiveBlogPosts: liveBlogPosts.length > 0,
  };
}

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const cachedCatalogue = useSyncExternalStore(
    subscribeCatalogueCache,
    getClientCatalogueCacheSnapshot,
    getServerCatalogueCacheSnapshot
  );
  const [liveCatalogue, setLiveCatalogue] = useState<CachedCataloguePayload | null>(
    null
  );
  const [loadingCatalogue, setLoadingCatalogue] = useState(true);

  const activeCatalogue = liveCatalogue ?? cachedCatalogue;
  const books =
    activeCatalogue && activeCatalogue.books.length > 0
      ? activeCatalogue.books
      : defaultBooks;
  const podcasts =
    activeCatalogue && activeCatalogue.podcasts.length > 0
      ? activeCatalogue.podcasts
      : defaultPodcasts;
  const blogPosts =
    activeCatalogue && activeCatalogue.blogPosts.length > 0
      ? activeCatalogue.blogPosts
      : defaultBlogPosts;
  const activeDiscounts = activeCatalogue?.activeDiscounts ?? [];
  const storeSettings = activeCatalogue?.storeSettings ?? DEFAULT_STORE_SETTINGS;
  const hasLiveBooks = activeCatalogue?.hasLiveBooks ?? false;
  const hasLivePodcasts = activeCatalogue?.hasLivePodcasts ?? false;
  const hasLiveBlogPosts = activeCatalogue?.hasLiveBlogPosts ?? false;

  // Defer Firebase Auth listener off initial paint (immediate on /admin)
  useEffect(() => {
    let active = true;
    let unsubscribeAuth: (() => void) | null = null;

    const connectAuth = async () => {
      try {
        const [{ onAuthStateChanged }, { doc, getDoc }, fb] = await Promise.all([
          import('firebase/auth'),
          import('firebase/firestore'),
          import('@/lib/firebase'),
        ]);
        if (!active) return;

        unsubscribeAuth = onAuthStateChanged(fb.auth, async (nextUser) => {
          if (!active) return;
          setUser(nextUser);
          if (!nextUser || !nextUser.emailVerified) {
            setIsAdmin(false);
            setAuthReady(true);
            return;
          }

          const normalizedEmail = nextUser.email?.trim().toLowerCase() ?? '';
          if (normalizedEmail === fb.PRIMARY_ADMIN_EMAIL.toLowerCase()) {
            setIsAdmin(true);
            setAuthReady(true);
            return;
          }

          try {
            const [adminUidDoc, inviteDoc] = await Promise.all([
              getDoc(doc(fb.db, 'admins', nextUser.uid)).catch(() => null),
              normalizedEmail
                ? getDoc(doc(fb.db, 'adminInvites', normalizedEmail)).catch(() => null)
                : Promise.resolve(null),
            ]);
            if (active) {
              setIsAdmin(
                Boolean(adminUidDoc?.exists() || inviteDoc?.exists())
              );
            }
          } catch {
            if (active) setIsAdmin(false);
          } finally {
            if (active) setAuthReady(true);
          }
        });
      } catch {
        if (active) setAuthReady(true);
      }
    };

    const isAdminRoute =
      typeof window !== 'undefined' &&
      window.location.pathname.startsWith('/admin');

    let timerId: ReturnType<typeof setTimeout> | null = null;
    let idleId: number | null = null;

    if (isAdminRoute) {
      void connectAuth();
    } else if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(() => void connectAuth(), {
        timeout: 1200,
      });
    } else {
      timerId = setTimeout(() => void connectAuth(), 350);
    }

    return () => {
      active = false;
      if (timerId !== null) clearTimeout(timerId);
      if (
        idleId !== null &&
        typeof window !== 'undefined' &&
        'cancelIdleCallback' in window
      ) {
        window.cancelIdleCallback(idleId);
      }
      unsubscribeAuth?.();
    };
  }, []);

  const refreshCatalogue = useCallback(async () => {
    setLoadingCatalogue(true);
    try {
      const payload = await fetchAllPublicCatalogue();
      setLiveCatalogue(payload);
      writeCachedCatalogue(payload);
    } finally {
      setLoadingCatalogue(false);
    }
  }, []);

  // Background-refresh live catalogue after first paint so Firestore never blocks hydration
  useEffect(() => {
    let active = true;

    const loadCatalogue = () => {
      void fetchAllPublicCatalogue()
        .then((payload) => {
          if (!active) return;
          setLiveCatalogue(payload);
          writeCachedCatalogue(payload);
        })
        .finally(() => {
          if (active) setLoadingCatalogue(false);
        });
    };

    let timerId: ReturnType<typeof setTimeout> | null = null;
    let idleId: number | null = null;

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(loadCatalogue, { timeout: 900 });
    } else {
      timerId = setTimeout(loadCatalogue, 200);
    }

    return () => {
      active = false;
      if (timerId !== null) clearTimeout(timerId);
      if (
        idleId !== null &&
        typeof window !== 'undefined' &&
        'cancelIdleCallback' in window
      ) {
        window.cancelIdleCallback(idleId);
      }
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const [{ signInWithPopup }, fb] = await Promise.all([
      import('firebase/auth'),
      import('@/lib/firebase'),
    ]);
    await signInWithPopup(fb.auth, fb.googleProvider);
  }, []);

  const logOut = useCallback(async () => {
    const [{ signOut }, fb] = await Promise.all([
      import('firebase/auth'),
      import('@/lib/firebase'),
    ]);
    await signOut(fb.auth);
  }, []);

  const getBookById = useCallback(
    (slug: string) => books.find((b) => b.id === slug),
    [books]
  );

  const getBlogPostById = useCallback(
    (slug: string) => blogPosts.find((p) => p.id === slug),
    [blogPosts]
  );

  return (
    <CatalogueContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        signInWithGoogle,
        logOut,
        books,
        podcasts,
        blogPosts,
        activeDiscounts,
        storeSettings,
        loadingCatalogue,
        hasLiveBooks,
        hasLivePodcasts,
        hasLiveBlogPosts,
        refreshCatalogue,
        getBookById,
        getBlogPostById,
      }}
    >
      {children}
    </CatalogueContext.Provider>
  );
}

export function useCatalogue() {
  const ctx = useContext(CatalogueContext);
  if (!ctx) {
    throw new Error('useCatalogue must be used within a CatalogueProvider');
  }
  return ctx;
}
