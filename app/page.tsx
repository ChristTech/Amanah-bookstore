'use client';

import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import Link from 'next/link';
import {
  authorProcess,
  BRAND_ASSETS,
  type Book,
} from '@/data/catalogue';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { computeEffectivePricing } from '@/lib/pricing';
import BookCard from '@/components/BookCard/BookCard';
import ContactSection from '@/components/ContactSection/ContactSection';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

interface BookSpreadPair {
  id: string;
  type: 'cover' | 'books';
  versoFolio: string;
  rectoFolio: string;
  leftBook?: Book;
  rightBook?: Book;
}

interface MobileBookPage {
  id: string;
  type: 'cover' | 'book' | 'coming-soon';
  folio: string;
  book?: Book;
}

const WELCOME_NOTE =
  'Welcome to Amanah Saais bookstore we have a mission to express life through stories, novels, poetry and words that brings Joy, laughter, depth, warmth and honest reflections of Faith and everyday life.';

const WELCOME_CHARS = Array.from(WELCOME_NOTE);

// Cumulative wall-clock timestamps (ms) so the pen writes at a consistent,
// brisk yet comfortably readable pace (~5.3s total) regardless of device speed.
const WELCOME_CHAR_TIMESTAMPS: number[] = (() => {
  const times: number[] = [];
  let elapsed = 0;
  for (const ch of WELCOME_CHARS) {
    elapsed += ch === ',' || ch === '.' ? 95 : ch === ' ' ? 28 : 24;
    times.push(elapsed);
  }
  return times;
})();

const ROMAN_FOLIOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];

function buildBookSpreads(list: Book[]): BookSpreadPair[] {
  const spreads: BookSpreadPair[] = [
    {
      id: 'spread-0',
      type: 'cover',
      versoFolio: 'I',
      rectoFolio: 'II',
    },
  ];
  for (let i = 0; i < list.length; i += 2) {
    const spreadIdx = Math.floor(i / 2) + 1;
    spreads.push({
      id: `spread-${spreadIdx}`,
      type: 'books',
      versoFolio: ROMAN_FOLIOS[i + 1] || String(i + 2),
      rectoFolio: ROMAN_FOLIOS[i + 2] || String(i + 3),
      leftBook: list[i],
      rightBook: list[i + 1],
    });
  }
  return spreads;
}

function buildMobileBookPages(list: Book[]): MobileBookPage[] {
  const pages: MobileBookPage[] = [{ id: 'mobile-page-0', type: 'cover', folio: 'I' }];
  list.forEach((book, idx) => {
    pages.push({
      id: `mobile-page-${idx + 1}`,
      type: 'book',
      folio: ROMAN_FOLIOS[idx + 1] || String(idx + 2),
      book,
    });
  });
  pages.push({
    id: `mobile-page-${list.length + 1}`,
    type: 'coming-soon',
    folio: ROMAN_FOLIOS[list.length + 1] || String(list.length + 2),
  });
  return pages;
}

const MOBILE_QUERY = '(max-width: 768px)';

function subscribeToMobileQuery(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getMobileSnapshot() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(MOBILE_QUERY).matches;
}

function getServerMobileSnapshot() {
  return false;
}

let hasPlayedIntroThisVisit = false;
const introSeenListeners = new Set<() => void>();

function subscribeToIntroSeen(callback: () => void) {
  introSeenListeners.add(callback);
  return () => {
    introSeenListeners.delete(callback);
  };
}

function getIntroSeenSnapshot() {
  return hasPlayedIntroThisVisit;
}

function getServerIntroSeenSnapshot() {
  return false;
}

function markIntroSeen() {
  if (hasPlayedIntroThisVisit) return;
  hasPlayedIntroThisVisit = true;
  introSeenListeners.forEach((listener) => listener());
}

type IntroStage = 'closed' | 'opening' | 'writing' | 'complete';

export default function HomePage() {
  const { openPurchaseModal, openSampleModal, theme } = useTheme();
  const { books, blogPosts, storeSettings } = useCatalogue();
  const bookSpreads = useMemo(() => buildBookSpreads(books), [books]);
  const mobileBookPages = useMemo(() => buildMobileBookPages(books), [books]);
  const isMobileBook = useSyncExternalStore(
    subscribeToMobileQuery,
    getMobileSnapshot,
    getServerMobileSnapshot
  );
  const hasSeenIntro = useSyncExternalStore(
    subscribeToIntroSeen,
    getIntroSeenSnapshot,
    getServerIntroSeenSnapshot
  );

  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;
  const fullLogoSrc =
    theme === 'dark' ? BRAND_ASSETS.logoDarkBg : BRAND_ASSETS.logoLightBg;

  const [introStage, setIntroStage] = useState<IntroStage>('closed');
  const [typedLength, setTypedLength] = useState(0);

  const effectiveIntroStage: IntroStage = hasSeenIntro ? 'complete' : introStage;

  const [activeSpread, setActiveSpread] = useState(0);
  const [flipState, setFlipState] = useState<{
    direction: 'next' | 'prev';
    fromIndex: number;
    toIndex: number;
  } | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const flipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Stage 1 -> Stage 2: Closed Book holds briefly showing branding, then swings open (once per page visit)
  useEffect(() => {
    if (effectiveIntroStage !== 'closed') return;
    const timer = setTimeout(() => {
      setIntroStage('opening');
    }, 850);
    return () => clearTimeout(timer);
  }, [effectiveIntroStage]);

  // Stage 2 -> Stage 3: 3D Cover finishes opening (-180deg), starts writing the welcome note
  useEffect(() => {
    if (effectiveIntroStage !== 'opening') return;
    const timer = setTimeout(() => {
      setIntroStage('writing');
    }, 1050);
    return () => clearTimeout(timer);
  }, [effectiveIntroStage]);

  // Stage 3 -> Stage 4: Frame-rate independent handwriting with the Amanah Saais logo pen
  useEffect(() => {
    if (effectiveIntroStage !== 'writing') return;

    const startTime = performance.now();
    let rafId = 0;
    let completeTimer: ReturnType<typeof setTimeout> | null = null;
    let lastCount = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      let nextCount = lastCount;
      while (
        nextCount < WELCOME_CHAR_TIMESTAMPS.length &&
        WELCOME_CHAR_TIMESTAMPS[nextCount] <= elapsed
      ) {
        nextCount += 1;
      }

      if (nextCount !== lastCount) {
        lastCount = nextCount;
        setTypedLength(nextCount);
      }

      if (nextCount < WELCOME_CHARS.length) {
        rafId = requestAnimationFrame(tick);
      } else {
        completeTimer = setTimeout(() => {
          markIntroSeen();
          setIntroStage('complete');
        }, 1300);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (completeTimer) clearTimeout(completeTimer);
    };
  }, [effectiveIntroStage]);

  const totalSpreads = isMobileBook ? mobileBookPages.length : bookSpreads.length;
  const safeActiveIndex = Math.min(activeSpread, totalSpreads - 1);
  const isBookOpen =
    effectiveIntroStage === 'writing' || effectiveIntroStage === 'complete';
  const displayedSpreadIndex = flipState
    ? Math.min(flipState.toIndex, totalSpreads - 1)
    : safeActiveIndex;
  const canGoBack = isBookOpen && displayedSpreadIndex > 0;
  const canGoNext = isBookOpen && displayedSpreadIndex < totalSpreads - 1;
  const showFlipNudge =
    effectiveIntroStage === 'complete' &&
    canGoNext &&
    displayedSpreadIndex === 0 &&
    !flipState;

  const triggerFlip = useCallback(
    (direction: 'next' | 'prev', targetIdx?: number) => {
      if (flipState) return;
      if (effectiveIntroStage === 'closed') {
        setIntroStage('opening');
        return;
      }
      if (effectiveIntroStage === 'writing') {
        markIntroSeen();
        setIntroStage('complete');
      }

      const nextIndex =
        typeof targetIdx === 'number'
          ? targetIdx
          : direction === 'next'
            ? safeActiveIndex + 1
            : safeActiveIndex - 1;

      if (
        nextIndex < 0 ||
        nextIndex >= totalSpreads ||
        nextIndex === safeActiveIndex
      ) {
        return;
      }

      setFlipState({
        direction,
        fromIndex: safeActiveIndex,
        toIndex: nextIndex,
      });

      if (flipTimeoutRef.current) {
        clearTimeout(flipTimeoutRef.current);
      }

      flipTimeoutRef.current = setTimeout(() => {
        setActiveSpread(nextIndex);
        setFlipState(null);
      }, 720);
    },
    [safeActiveIndex, flipState, effectiveIntroStage, totalSpreads]
  );

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0 && safeActiveIndex < totalSpreads - 1) {
        triggerFlip('next');
      } else if (deltaX > 0 && safeActiveIndex > 0) {
        triggerFlip('prev');
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  const renderComingSoonLeaf = (folio: string) => (
    <div className="as-spread-book-leaf as-coming-soon-leaf">
      <div className="as-page-folio-head">
        <span>Amanah Saais</span>
        <span className="as-folio-rule" />
        <span>{folio}</span>
      </div>

      <div className="as-last-page-coming-soon">
        <img
          src={iconSrc}
          alt=""
          className="as-hero-nib-emblem"
          width={24}
          height={48}
          referrerPolicy="no-referrer"
        />
        <span className="as-last-page-rule" aria-hidden="true" />
        <p className="as-last-page-coming-text">Coming soon</p>
        <span className="as-last-page-rule" aria-hidden="true" />
      </div>

      <div className="as-page-folio-foot" aria-hidden="true">
        <BrandOrnament variant="folio" />
      </div>
    </div>
  );

  const renderPurchaseLeaf = (book: Book, side: 'verso' | 'recto', folio: string) => (
    <div className="as-spread-book-leaf">
      <div className="as-page-folio-head">
        {side === 'verso' ? (
          <>
            <span>{folio}</span>
            <span className="as-folio-rule" />
            <span>
              {book.volume} · {book.category}
            </span>
          </>
        ) : (
          <>
            <span>
              {book.volume} · {book.category}
            </span>
            <span className="as-folio-rule" />
            <span>{folio}</span>
          </>
        )}
      </div>

      <div className="as-spread-book-showcase">
        <div className="as-spread-book-3d-wrap">
          <Link
            href={book.href}
            className="as-3d-book-scene"
            aria-label={`${book.title} ${book.subtitle}`}
          >
            <div className="as-3d-book as-3d-book-spread-size">
              <div className="as-3d-book-inner-page" aria-hidden="true">
                <div className="as-inner-page-lines">
                  <span className="as-inner-page-title">{book.volume}</span>
                  <span className="as-inner-page-rule" />
                  <span className="as-inner-page-ornament">
                    <BrandOrnament variant="inner-page" />
                  </span>
                </div>
              </div>
              <div className="as-3d-book-pages" aria-hidden="true" />
              <div className="as-3d-book-spine" aria-hidden="true" />
              <div className="as-3d-book-front">
                <img
                  src={book.image}
                  alt={`${book.title} ${book.subtitle}`}
                  className="as-book-cover-img"
                  referrerPolicy="no-referrer"
                />
                <div className="as-book-spine-groove" aria-hidden="true" />
                <div className="as-book-light-sheen" aria-hidden="true" />
              </div>
            </div>
          </Link>
        </div>

        <div className="as-spread-book-details">
          <p className="as-unboxed-meta as-spread-book-meta">
            <span>{book.volume}</span>
            <span className="as-sep" aria-hidden="true">·</span>
            <span>{book.category}</span>
            {book.comingSoon && (
              <>
                <span className="as-sep" aria-hidden="true">·</span>
                <span className="as-spread-coming-tag">Coming soon</span>
              </>
            )}
          </p>

          <h2 className="as-spread-book-title">
            <Link href={book.href}>
              {book.title}
              {book.subtitle && book.subtitle !== 'Ebook' && (
                <span className="as-book-subtitle-inline"> — {book.subtitle}</span>
              )}
            </Link>
          </h2>

          <p className="as-spread-book-desc">{book.description.split('\n\n')[0]}</p>

          {(() => {
            const bookPricing = computeEffectivePricing(book, storeSettings);
            return (
              <div className="as-book-price-line as-spread-price-line">
                <strong className="as-book-price">{bookPricing.formattedFinalNgn}</strong>
                {bookPricing.hasDiscount && (
                  <span className="as-price-strike">{bookPricing.formattedBaseNgn}</span>
                )}
                <span className="as-sep" aria-hidden="true">·</span>
                <em className="as-book-usd">{bookPricing.formattedFinalUsd}</em>
              </div>
            );
          })()}

          <div className="as-spread-book-actions">
            {book.comingSoon ? (
              <Link href={book.href} className="as-btn as-btn-outline as-btn-sm">
                Preorder
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  className="as-btn as-btn-gold as-btn-sm"
                  onClick={() => openPurchaseModal(book)}
                >
                  Buy now
                </button>
                <button
                  type="button"
                  className="as-btn as-btn-outline as-btn-sm"
                  onClick={() => openSampleModal(book)}
                >
                  Read sample
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="as-page-folio-foot" aria-hidden="true">
        <BrandOrnament variant="folio" />
      </div>
    </div>
  );

  const renderSpreadSide = (spread: BookSpreadPair, side: 'verso' | 'recto') => {
    if (spread.type === 'cover') {
      if (side === 'verso') {
        const showWrittenNote = effectiveIntroStage !== 'complete';

        return (
          <div className="as-spread-book-leaf">
            <div className="as-page-folio-head">
              <span>{spread.versoFolio}</span>
              <span className="as-folio-rule" />
              <span>Amanah Saais</span>
            </div>

            <div className="as-verso-stage-container">
              {showWrittenNote ? (
                <div className="as-welcome-note-sheet" aria-label={WELCOME_NOTE}>
                  <div className="as-welcome-note-ruled-box">
                    <div className="as-welcome-ruled-lines" aria-hidden="true">
                      {Array.from({ length: 16 }).map((_, lineIdx) => (
                        <span key={lineIdx} className="as-welcome-ruled-line" />
                      ))}
                    </div>
                    <p className="as-welcome-handwritten-note">
                      {WELCOME_CHARS.map((char, index) => {
                        const isWritten = index < typedLength;
                        const isFreshInk =
                          isWritten && index >= Math.max(0, typedLength - 4);
                        const isPenPosition = index === typedLength;

                        return (
                          <React.Fragment key={index}>
                            {isPenPosition && (
                              <span
                                className="as-pen-nib-anchor"
                                aria-hidden="true"
                              >
                                <img
                                  src={iconSrc}
                                  alt=""
                                  className="as-inline-logo-pen is-writing"
                                  width={22}
                                  height={44}
                                  referrerPolicy="no-referrer"
                                />
                                <span className="as-pen-ink-glow" />
                              </span>
                            )}
                            <span
                              className={
                                isFreshInk
                                  ? 'as-char-fresh-ink'
                                  : isWritten
                                    ? 'as-char-dried-ink'
                                    : 'as-char-unwritten'
                              }
                              aria-hidden={!isWritten}
                            >
                              {char}
                            </span>
                          </React.Fragment>
                        );
                      })}
                      {typedLength >= WELCOME_CHARS.length && (
                        <span className="as-pen-nib-anchor" aria-hidden="true">
                          <img
                            src={iconSrc}
                            alt=""
                            className="as-inline-logo-pen is-resting"
                            width={22}
                            height={44}
                            referrerPolicy="no-referrer"
                          />
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="as-hero-identity as-verso-main-fade-in">
                  <img
                    src={iconSrc}
                    alt=""
                    className="as-hero-nib-emblem"
                    width={26}
                    height={52}
                    referrerPolicy="no-referrer"
                  />

                  <h1 id="author-name" className="as-hero-title">
                    Stories that stay.
                  </h1>

                  <svg
                    className="as-ink-flourish-svg"
                    viewBox="0 0 360 36"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      className="as-ink-flourish-path"
                      d="M12 22 C 95 6, 175 34, 290 16 C 325 10, 348 18, 318 26 C 282 34, 195 28, 148 22"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  <p className="as-hero-disciplines" aria-label="Poet, Novelist, Writer">
                    <span>Poet</span>
                    <span className="as-gold-dot" aria-hidden="true">·</span>
                    <span>Novelist</span>
                    <span className="as-gold-dot" aria-hidden="true">·</span>
                    <span>Writer</span>
                  </p>
                </div>
              )}
            </div>

            <div className="as-page-folio-foot" aria-hidden="true">
              <BrandOrnament variant="folio" />
            </div>
          </div>
        );
      }

      return (
        <div className="as-spread-book-leaf">
          <div className="as-page-folio-head">
            <span>Featured Releases</span>
            <span className="as-folio-rule" />
            <span>{spread.rectoFolio}</span>
          </div>

          <div className="as-hero-3d-pair">
            {books.slice(0, 2).map((book) => (
              <div key={book.id} className="as-hero-3d-slot">
                <Link
                  href={book.href}
                  className="as-3d-book-scene as-hero-book-trigger"
                  aria-label={`${book.title} ${book.subtitle}`}
                >
                  <div className="as-3d-book">
                    <div className="as-3d-book-inner-page" aria-hidden="true">
                      <div className="as-inner-page-lines">
                        <span className="as-inner-page-title">{book.subtitle}</span>
                        <span className="as-inner-page-rule" />
                        <span className="as-inner-page-ornament">
                          <BrandOrnament variant="inner-page" />
                        </span>
                      </div>
                    </div>
                    <div className="as-3d-book-pages" aria-hidden="true" />
                    <div className="as-3d-book-spine" aria-hidden="true" />
                    <div className="as-3d-book-front">
                      <img
                        src={book.image}
                        alt={`${book.title} ${book.subtitle}`}
                        loading="eager"
                        className="as-book-cover-img"
                        referrerPolicy="no-referrer"
                      />
                      <div className="as-book-spine-groove" aria-hidden="true" />
                      <div className="as-book-light-sheen" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
                <span className="as-hero-slot-caption">{book.volume}</span>
                <div className="as-hero-slot-actions">
                  <button
                    type="button"
                    className="as-btn as-btn-gold as-btn-xs"
                    onClick={() => openPurchaseModal(book)}
                  >
                    Buy now
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="as-page-folio-foot" aria-hidden="true">
            <BrandOrnament variant="folio" />
          </div>
        </div>
      );
    }

    const targetBook = side === 'verso' ? spread.leftBook : spread.rightBook;
    const folio = side === 'verso' ? spread.versoFolio : spread.rectoFolio;
    if (!targetBook) {
      return renderComingSoonLeaf(folio);
    }
    return renderPurchaseLeaf(targetBook, side, folio);
  };

  const renderMobilePage = (page: MobileBookPage) => {
    if (page.type === 'cover') {
      return renderSpreadSide(bookSpreads[0], 'verso');
    }
    if (page.type === 'coming-soon' || !page.book) {
      return renderComingSoonLeaf(page.folio);
    }
    return renderPurchaseLeaf(page.book, 'recto', page.folio);
  };

  const currentSpread = bookSpreads[Math.min(safeActiveIndex, bookSpreads.length - 1)];
  const targetSpread = flipState
    ? bookSpreads[Math.min(flipState.toIndex, bookSpreads.length - 1)]
    : null;

  const currentMobilePage =
    mobileBookPages[Math.min(safeActiveIndex, mobileBookPages.length - 1)];
  const targetMobilePage = flipState
    ? mobileBookPages[Math.min(flipState.toIndex, mobileBookPages.length - 1)]
    : null;

  // Determine what static left and right base pages display during a 3D page turn
  const baseLeftSpread =
    flipState && flipState.direction === 'prev' ? targetSpread! : currentSpread;
  const baseRightSpread =
    flipState && flipState.direction === 'next' ? targetSpread! : currentSpread;

  const baseMobilePage =
    flipState && flipState.direction === 'next' && targetMobilePage
      ? targetMobilePage
      : currentMobilePage;

  return (
    <div className="as-page-wrapper">
      {/* 1. INTERACTIVE 3D FLIPBOOK HERO SPREAD (Starts Closed, Opens & Writes Note) */}
      <section id="home" className="as-hero-book-section" aria-labelledby="author-name">
        {/* Ambient Floating Dust Motes */}
        <div className="as-dust-field" aria-hidden="true">
          <span className="as-mote as-mote-1" />
          <span className="as-mote as-mote-2" />
          <span className="as-mote as-mote-3" />
          <span className="as-mote as-mote-4" />
          <span className="as-mote as-mote-5" />
          <span className="as-mote as-mote-6" />
        </div>

        <div className="as-container">
          <div className="as-flipbook-stage">
            {/* System / Desktop Left Flip Arrow — only visible after flipping past the first page */}
            <div className="as-flipbook-arrow-slot">
              {canGoBack && (
                <button
                  type="button"
                  className="as-flipbook-arrow as-flipbook-arrow-prev"
                  onClick={() => triggerFlip('prev')}
                  aria-label="Previous book spread"
                >
                  <span aria-hidden="true">←</span>
                </button>
              )}
            </div>

            {/* Open Book Spread with Closed-to-Open Cover Animation & 3D Page-Turn */}
            <div
              className={`as-hero-open-spread as-spread-sheet as-flipbook-sheet is-visible is-intro-${effectiveIntroStage} ${
                isMobileBook ? 'as-flipbook-single-mode' : ''
              } ${flipState ? `is-flipping-${flipState.direction}` : ''}`}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {isMobileBook ? (
                /* Mobile Single-Page Full-Width Book Leaf */
                <div className="as-spread-page as-spread-recto as-mobile-single-page">
                  <div className="as-mobile-spine-edge" aria-hidden="true">
                    <div className="as-spine-ribbon" />
                  </div>
                  {renderMobilePage(baseMobilePage)}
                  {canGoBack && (
                    <button
                      type="button"
                      className="as-page-corner-curl as-page-corner-left"
                      onClick={() => triggerFlip('prev')}
                      aria-label="Previous page"
                    />
                  )}
                  {canGoNext && (
                    <button
                      type="button"
                      className={`as-page-corner-curl as-page-corner-right ${
                        showFlipNudge ? 'is-nudging' : ''
                      }`}
                      onClick={() => triggerFlip('next')}
                      aria-label="Next page"
                    />
                  )}
                  {showFlipNudge && (
                    <>
                      <span className="as-page-edge-shimmer" aria-hidden="true" />
                      <button
                        type="button"
                        className="as-page-flip-nudge"
                        onClick={() => triggerFlip('next')}
                        aria-label="Flip page to explore books"
                      >
                        <span className="as-page-flip-nudge-text">Flip page</span>
                        <span className="as-page-flip-nudge-arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <>
                  {/* Left Base Page (Verso) */}
                  <div className="as-spread-page as-spread-verso as-hero-verso">
                    {renderSpreadSide(baseLeftSpread, 'verso')}
                    {canGoBack && (
                      <button
                        type="button"
                        className="as-page-corner-curl as-page-corner-left"
                        onClick={() => triggerFlip('prev')}
                        aria-label="Previous page"
                      />
                    )}
                  </div>

                  {/* Center Book Spine Gutter */}
                  <div className="as-spread-spine" aria-hidden="true">
                    <div className="as-spine-ribbon" />
                  </div>

                  {/* Right Base Page (Recto) */}
                  <div className="as-spread-page as-spread-recto as-hero-recto">
                    {renderSpreadSide(baseRightSpread, 'recto')}
                    {canGoNext && (
                      <button
                        type="button"
                        className={`as-page-corner-curl as-page-corner-right ${
                          showFlipNudge ? 'is-nudging' : ''
                        }`}
                        onClick={() => triggerFlip('next')}
                        aria-label="Next page"
                      />
                    )}
                    {showFlipNudge && (
                      <>
                        <span className="as-page-edge-shimmer" aria-hidden="true" />
                        <button
                          type="button"
                          className="as-page-flip-nudge"
                          onClick={() => triggerFlip('next')}
                          aria-label="Flip page to explore books"
                        >
                          <span className="as-page-flip-nudge-text">Flip page</span>
                          <span className="as-page-flip-nudge-arrow" aria-hidden="true">
                            →
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}

              {/* 3D Hardcover Front Cover (Visible when book is Closed or Opening on load) */}
              {(effectiveIntroStage === 'closed' || effectiveIntroStage === 'opening') && (
                <div
                  className={`as-book-intro-cover ${
                    effectiveIntroStage === 'opening' ? 'is-opening' : ''
                  }`}
                  aria-hidden="true"
                >
                  {/* Front of Closed Hardcover Book: Branding + Amanah Saais + Book Store */}
                  <div className="as-intro-cover-face as-intro-cover-front">
                    <div className="as-intro-cover-spine-hinge" />
                    <div className="as-intro-cover-border">
                      <span className="as-corner-ornament as-corner-tl" />
                      <span className="as-corner-ornament as-corner-tr" />
                      <span className="as-corner-ornament as-corner-bl" />
                      <span className="as-corner-ornament as-corner-br" />

                      <img
                        src={iconSrc}
                        alt=""
                        className="as-intro-cover-emblem"
                        width={36}
                        height={72}
                        decoding="async"
                        fetchPriority="high"
                        referrerPolicy="no-referrer"
                      />

                      <img
                        src={fullLogoSrc}
                        alt="Amanah Saais"
                        className="as-intro-cover-logo"
                        width={240}
                        height={56}
                        decoding="async"
                        fetchPriority="high"
                        referrerPolicy="no-referrer"
                      />

                      <div className="as-intro-cover-divider" />

                      <p className="as-intro-cover-name">Amanah Saais</p>
                      <p className="as-intro-cover-store">Book Store</p>
                    </div>
                    <div className="as-intro-cover-sheen" />
                  </div>

                  {/* Inside of Front Cover (Reveals the Left Page as it swings open -180deg) */}
                  <div className="as-intro-cover-face as-intro-cover-inside as-spread-page as-spread-verso">
                    <div className="as-spread-book-leaf">
                      <div className="as-page-folio-head">
                        <span>I</span>
                        <span className="as-folio-rule" />
                        <span>Amanah Saais</span>
                      </div>
                      <div className="as-verso-stage-container">
                        <div className="as-welcome-note-sheet">
                          <div className="as-welcome-note-ruled-box as-welcome-note-ruled-preview">
                            <div className="as-welcome-ruled-lines" aria-hidden="true">
                              {Array.from({ length: 6 }).map((_, lineIdx) => (
                                <span key={lineIdx} className="as-welcome-ruled-line" />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="as-page-folio-foot">
                        <BrandOrnament variant="folio" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3D Turning Page Leaf Overlay during Flip Animation */}
              {flipState &&
                (isMobileBook && targetMobilePage ? (
                  <div
                    className={`as-turning-leaf as-turning-leaf-mobile as-turning-mobile-${flipState.direction}`}
                    aria-hidden="true"
                  >
                    <div className="as-turning-face as-turning-front as-spread-page as-spread-recto as-mobile-single-page">
                      {renderMobilePage(
                        flipState.direction === 'next'
                          ? currentMobilePage
                          : targetMobilePage
                      )}
                      <div className="as-turning-shade-front" />
                    </div>
                    <div className="as-turning-face as-turning-back as-spread-page as-spread-verso">
                      <div className="as-turning-shade-back" />
                    </div>
                  </div>
                ) : (
                  targetSpread && (
                    <div
                      className={`as-turning-leaf as-turning-${flipState.direction}`}
                      aria-hidden="true"
                    >
                      {flipState.direction === 'next' ? (
                        <>
                          {/* Front of turning right-hand page = outgoing recto */}
                          <div className="as-turning-face as-turning-front as-spread-page as-spread-recto">
                            {renderSpreadSide(currentSpread, 'recto')}
                            <div className="as-turning-shade-front" />
                          </div>
                          {/* Back of turning right-hand page = incoming verso */}
                          <div className="as-turning-face as-turning-back as-spread-page as-spread-verso">
                            {renderSpreadSide(targetSpread, 'verso')}
                            <div className="as-turning-shade-back" />
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Front of turning left-hand page = outgoing verso */}
                          <div className="as-turning-face as-turning-front as-spread-page as-spread-verso">
                            {renderSpreadSide(currentSpread, 'verso')}
                            <div className="as-turning-shade-front" />
                          </div>
                          {/* Back of turning left-hand page = incoming recto */}
                          <div className="as-turning-face as-turning-back as-spread-page as-spread-recto">
                            {renderSpreadSide(targetSpread, 'recto')}
                            <div className="as-turning-shade-back" />
                          </div>
                        </>
                      )}
                    </div>
                  )
                ))}
            </div>

            {/* System / Desktop Right Flip Arrow — hidden on the final page */}
            <div className="as-flipbook-arrow-slot">
              {canGoNext && (
                <button
                  type="button"
                  className="as-flipbook-arrow as-flipbook-arrow-next"
                  onClick={() => triggerFlip('next')}
                  aria-label="Next book spread"
                >
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </div>

          {/* Spread Folio Navigation Dots & Mobile Flip Bar */}
          <div className="as-flipbook-controls">
            <div className="as-flipbook-mobile-slot">
              {canGoBack && (
                <button
                  type="button"
                  className="as-flipbook-mobile-btn"
                  onClick={() => triggerFlip('prev')}
                  aria-label="Previous page"
                >
                  ←
                </button>
              )}
            </div>

            <div className="as-flipbook-folios" role="tablist" aria-label="Book pages">
              {isMobileBook
                ? mobileBookPages.map((page, idx) => {
                    const isActive = displayedSpreadIndex === idx;
                    return (
                      <button
                        key={page.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`as-folio-dot as-folio-dot-mobile ${isActive ? 'is-active' : ''}`}
                        onClick={() => {
                          if (idx === safeActiveIndex) return;
                          triggerFlip(idx > safeActiveIndex ? 'next' : 'prev', idx);
                        }}
                      >
                        <span>{page.folio}</span>
                      </button>
                    );
                  })
                : bookSpreads.map((spread, idx) => {
                    const isActive = displayedSpreadIndex === idx;
                    return (
                      <button
                        key={spread.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`as-folio-dot ${isActive ? 'is-active' : ''}`}
                        onClick={() => {
                          if (idx === safeActiveIndex) return;
                          triggerFlip(idx > safeActiveIndex ? 'next' : 'prev', idx);
                        }}
                      >
                        <span>
                          {spread.versoFolio}–{spread.rectoFolio}
                        </span>
                      </button>
                    );
                  })}
            </div>

            <div className="as-flipbook-mobile-slot">
              {canGoNext && (
                <button
                  type="button"
                  className="as-flipbook-mobile-btn"
                  onClick={() => triggerFlip('next')}
                  aria-label="Next page"
                >
                  →
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* 2. BOOKS CHAPTER */}
      <section id="books" className="as-section" aria-labelledby="books-heading">
        <div className="as-container">
          <div className="as-section-header-split as-reveal">
            <div>
              <h2 id="books-heading" className="as-section-title">
                Books
              </h2>
            </div>
          </div>

          <div className="as-books-grid">
            {books.map((book, index) => (
              <BookCard key={book.id} book={book} index={index} />
            ))}
          </div>

          <div className="as-section-footer-center as-reveal">
            <Link href="/books" className="as-btn as-btn-outline as-btn-lg">
              <span>All Books</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* 3. PROCESS CHAPTER */}
      <section className="as-section" aria-labelledby="process-heading">
        <div className="as-container">
          <div className="as-section-header-split as-reveal">
            <div>
              <p className="as-eyebrow">Process</p>
              <h2 id="process-heading" className="as-section-title">
                Process Delivers Stories
              </h2>
            </div>
            <span className="as-section-side-note">The approach</span>
          </div>

          <div className="as-process-grid">
            {authorProcess.map((item) => (
              <article key={item.step} className="as-process-card">
                <div className="as-leaf-corner-fold" aria-hidden="true" />
                <div className="as-process-num-row">
                  <span className="as-process-step">{item.step}</span>
                  <span className="as-leaf-ornament" aria-hidden="true">
                    <BrandOrnament variant="leaf" />
                  </span>
                </div>
                <h3 className="as-process-title">{item.title}</h3>
                <p className="as-process-text">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* 4. WEEKLY THOUGHTS / BLOG CHAPTER */}
      <section id="podcast" className="as-section" aria-labelledby="journal-heading">
        <div className="as-container">
          <div className="as-section-header-split as-reveal">
            <div>
              <h2 id="journal-heading" className="as-section-title">
                My weekly thoughts
              </h2>
            </div>
            <span className="as-section-side-note">Blog</span>
          </div>

          <div className="as-journal-grid">
            {blogPosts.slice(0, 3).map((post) => {
              const isExternal = Boolean(post.externalUrl);
              const href = isExternal ? post.externalUrl! : `/blog/${post.id}`;
              return (
                <article key={post.id} className="as-journal-card">
                  {isExternal ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="as-journal-img-link"
                      aria-label={post.title}
                    >
                      <img
                        src={post.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="as-journal-img"
                        referrerPolicy="no-referrer"
                      />
                    </a>
                  ) : (
                    <Link href={href} className="as-journal-img-link" aria-label={post.title}>
                      <img
                        src={post.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="as-journal-img"
                        referrerPolicy="no-referrer"
                      />
                    </Link>
                  )}
                  <div className="as-journal-body">
                    <div className="as-unboxed-meta">
                      <span>{post.category}</span>
                      {post.date && (
                        <>
                          <span className="as-sep" aria-hidden="true">·</span>
                          <time>{post.date}</time>
                        </>
                      )}
                    </div>
                    <h3 className="as-journal-title">
                      {isExternal ? (
                        <a href={href} target="_blank" rel="noreferrer">
                          {post.title} ↗
                        </a>
                      ) : (
                        <Link href={href}>{post.title}</Link>
                      )}
                    </h3>
                    <p className="as-journal-text">{post.excerpt}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="as-section-footer-center as-reveal">
            <Link href="/blog" className="as-btn as-btn-outline as-btn-lg">
              <span>All Blog Posts</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* 5. CONTACT SPREAD */}
      <ContactSection />
    </div>
  );
}
