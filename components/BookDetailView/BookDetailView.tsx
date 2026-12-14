'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type Book, BRAND_ASSETS } from '@/data/catalogue';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { computeEffectivePricing } from '@/lib/pricing';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

interface BookDetailViewProps {
  book: Book;
  slug?: string;
}

export default function BookDetailView({ book: initialBook, slug }: BookDetailViewProps) {
  const router = useRouter();
  const { openSampleModal, theme } = useTheme();
  const { getBookById, storeSettings } = useCatalogue();
  const book = getBookById(slug || initialBook.id) || initialBook;
  const pricing = computeEffectivePricing(book, storeSettings);
  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <div className="as-page-wrapper">
      {/* Chapter Banner with Prominent Back Navigation */}
      <section className="as-page-banner">
        <div className="as-container">
          <div className="as-pdp-back-bar">
            <button
              type="button"
              className="as-btn as-btn-outline as-btn-sm as-back-btn"
              onClick={handleGoBack}
            >
              <span aria-hidden="true">←</span>
              <span>Back</span>
            </button>

            <nav className="as-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <Link href="/books">Books</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <span aria-current="page">{book.subtitle}</span>
            </nav>
          </div>

          <div className="as-banner-split">
            <div className="as-reveal is-visible">
              <h1 className="as-page-banner-title">{book.title}</h1>
            </div>
            <p className="as-banner-chapter-label">{book.volume}</p>
          </div>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* Open Two-Page Book Spread for Book Detail */}
      <section className="as-section">
        <div className="as-container">
          <div className="as-spread-sheet">
            {/* Left Page (Verso): 3D Hardcover Book */}
            <div className="as-spread-page as-spread-verso as-pdp-verso">
              <div className="as-page-folio-head">
                <button
                  type="button"
                  className="as-folio-back-link"
                  onClick={handleGoBack}
                >
                  ← Back
                </button>
                <span className="as-folio-rule" />
                <span>I</span>
              </div>

              <div className="as-pdp-3d-stage">
                <div className="as-3d-book as-3d-book-large">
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
              </div>

              <div className="as-page-folio-foot" aria-hidden="true">
                <BrandOrnament variant="folio" />
              </div>
            </div>

            {/* Center Spine Crease */}
            <div className="as-spread-spine" aria-hidden="true">
              <div className="as-spine-ribbon" />
            </div>

            {/* Right Page (Recto): Book Copy & Purchase */}
            <div className="as-spread-page as-spread-recto">
              <div className="as-page-folio-head">
                <span>{book.subtitle}</span>
                <span className="as-folio-rule" />
                <span>II</span>
              </div>

              <article className="as-pdp-copy">
                <div className="as-unboxed-meta">
                  <span>Ebook</span>
                  {book.comingSoon && (
                    <>
                      <span className="as-sep" aria-hidden="true">·</span>
                      <span>Coming soon</span>
                    </>
                  )}
                </div>

                <h2 className="as-pdp-subtitle-heading">{book.subtitle}</h2>

                <div className="as-pdp-desc-stack">
                  {book.description.split('\n\n').map((paragraph, idx) => (
                    <p
                      key={idx}
                      className={idx === 0 ? 'as-book-dropcap-prose' : 'as-pdp-desc-paragraph'}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                {book.excerpt && (
                  <blockquote className="as-pdp-excerpt-leaf">
                    <img
                      src={iconSrc}
                      alt=""
                      className="as-leaf-nib"
                      width={16}
                      height={32}
                      referrerPolicy="no-referrer"
                    />
                    <p>{book.excerpt}</p>
                  </blockquote>
                )}

                <div className="as-pdp-price-block">
                  <strong className="as-pdp-price-main">{pricing.formattedFinalNgn}</strong>
                  {pricing.hasDiscount && (
                    <span className="as-price-strike">{pricing.formattedBaseNgn}</span>
                  )}
                  <span className="as-sep" aria-hidden="true">·</span>
                  <em className="as-pdp-price-usd">{pricing.formattedFinalUsd}</em>
                  {pricing.hasDiscount && (
                    <span className="as-pdp-discount-badge">{pricing.badgeLabel}</span>
                  )}
                </div>

                <div className="as-pdp-primary-actions">
                  {book.comingSoon ? (
                    <div className="as-preorder-pending">
                      <button type="button" className="as-btn as-btn-outline" disabled>
                        Preorder coming soon
                      </button>
                      <p>Preorders are not open yet.</p>
                    </div>
                  ) : (
                    <>
                      <a
                        className="as-btn as-btn-gold"
                        href={book.paystackUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>Buy on Paystack</span>
                      </a>
                      {book.selarUrl && (
                        <a
                          className="as-btn as-btn-outline"
                          href={book.selarUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Buy on Selar
                        </a>
                      )}
                      <a
                        className="as-btn as-btn-outline"
                        href={book.amazonUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Buy on Amazon
                      </a>
                    </>
                  )}
                </div>
              </article>

              <div className="as-page-folio-foot" aria-hidden="true">
                <BrandOrnament variant="folio" />
              </div>
            </div>
          </div>

          {book.pdf && (
            <div id="sample" className="as-quick-read-panel as-reveal">
              <div className="as-quick-read-copy">
                <span className="as-eyebrow">Ebook preview</span>
                <h3>Read sample</h3>
              </div>
              <div className="as-quick-read-actions">
                <button
                  type="button"
                  className="as-btn as-btn-outline"
                  onClick={() => openSampleModal(book)}
                >
                  <span>Read sample</span>
                </button>
                <a
                  className="as-btn as-btn-gold"
                  href={book.pdf}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>Read sample ↗</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
