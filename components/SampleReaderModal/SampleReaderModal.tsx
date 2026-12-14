'use client';

import React, { useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { BRAND_ASSETS } from '@/data/catalogue';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

export default function SampleReaderModal() {
  const { sampleBook, closeSampleModal, openPurchaseModal, theme } = useTheme();

  useEffect(() => {
    if (!sampleBook) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSampleModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sampleBook, closeSampleModal]);

  if (!sampleBook) return null;

  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;

  return (
    <div className="as-modal-backdrop">
      <button
        type="button"
        className="as-backdrop-dismiss"
        onClick={closeSampleModal}
        aria-label="Close sample reader"
      />
      <dialog
        open
        className="as-modal-card as-open-book-modal"
        aria-modal="true"
        aria-labelledby="sample-modal-title"
      >
        <div className="as-bookplate-bookmark" aria-hidden="true" />

        <button
          type="button"
          className="as-modal-close"
          onClick={closeSampleModal}
          aria-label="Close"
        >
          ✕
        </button>

        {/* Open Two-Page Hardcover Book Spread */}
        <div className="as-open-book-spread">
          {/* Verso (Left Page): Book Plate & Cover */}
          <div className="as-open-book-page as-page-verso">
            <div className="as-page-running-head">
              <span>{sampleBook.volume}</span>
              <span>I</span>
            </div>
            <div className="as-verso-cover-plate">
              <img
                src={sampleBook.image}
                alt={`${sampleBook.title} ${sampleBook.subtitle}`}
                referrerPolicy="no-referrer"
              />
            </div>
            <h2 id="sample-modal-title" className="as-verso-title">
              {sampleBook.title}
            </h2>
            <p className="as-verso-subtitle">{sampleBook.subtitle}</p>
          </div>

          {/* Center Spine Gutter */}
          <div className="as-open-book-spine-gutter" aria-hidden="true" />

          {/* Recto (Right Page): Typeset Literary Excerpt */}
          <div className="as-open-book-page as-page-recto">
            <div className="as-page-running-head">
              <span>Ebook preview</span>
              <span>II</span>
            </div>

            <div className="as-recto-body">
              <img
                src={iconSrc}
                alt=""
                className="as-sample-nib"
                width={18}
                height={36}
                referrerPolicy="no-referrer"
              />

              {sampleBook.excerpt ? (
                <p className="as-book-dropcap-prose">{sampleBook.excerpt}</p>
              ) : (
                <div className="as-recto-description-stack">
                  {sampleBook.description.split('\n\n').map((paragraph, idx) => (
                    <p
                      key={idx}
                      className={idx === 0 ? 'as-book-dropcap-prose' : 'as-recto-description'}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              <div className="as-chapter-ornament" aria-hidden="true">
                <BrandOrnament variant="folio" />
              </div>

              {sampleBook.excerpt && (
                <div className="as-recto-description-stack">
                  {sampleBook.description.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className="as-recto-description">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="as-recto-footer">
              {sampleBook.pdf && (
                <a
                  href={sampleBook.pdf}
                  target="_blank"
                  rel="noreferrer"
                  className="as-btn as-btn-outline as-btn-sm"
                >
                  Read sample ↗
                </a>
              )}
              {!sampleBook.comingSoon && (
                <button
                  type="button"
                  className="as-btn as-btn-gold as-btn-sm"
                  onClick={() => openPurchaseModal(sampleBook)}
                >
                  Buy now
                </button>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
