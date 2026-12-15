'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BRAND_ASSETS, aboutServices } from '@/data/catalogue';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

const READER_REVIEWS = [
  {
    quote:
      'Amanah’s writing feels cinematic and intimate at once, with stories that keep unfolding long after the last page ends.',
    author: 'Reader Note',
    context: 'Fiction & Fantasy Reader',
  },
  {
    quote:
      'Every chapter balances warmth, humor, and honest faith in a way that feels deeply human and impossible to put down.',
    author: 'Book Club Reader',
    context: 'Amanah Saais Library',
  },
  {
    quote:
      'Her characters stay with you like old friends—brave, imperfect, and full of heart.',
    author: 'Verified Reader',
    context: 'Bookstore Reader',
  },
];

export default function AboutPage() {
  const [reviewTurn, setReviewTurn] = useState(0);
  const currentReview =
    READER_REVIEWS[
      ((reviewTurn % READER_REVIEWS.length) + READER_REVIEWS.length) %
        READER_REVIEWS.length
    ];

  return (
    <div className="as-page-wrapper">
      {/* Chapter Banner */}
      <section className="as-page-banner">
        <div className="as-container as-banner-split">
          <div className="as-reveal">
            <h1 className="as-page-banner-title">About Me</h1>
            <nav className="as-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <span aria-current="page">About</span>
            </nav>
          </div>
          <p className="as-banner-chapter-label">Who I Am</p>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* Author Bio Open Book Spread */}
      <section className="as-section">
        <div className="as-container">
          <div className="as-spread-sheet">
            {/* Left Page (Verso): Framed Author Portrait Plate */}
            <div className="as-spread-page as-spread-verso">
              <div className="as-page-folio-head">
                <span>I</span>
                <span className="as-folio-rule" />
                <span>Amanah Saais</span>
              </div>

              <div className="as-about-portrait-plate" aria-label="Amanah Saais">
                <figure className="as-about-portrait-frame">
                  <img
                    src={BRAND_ASSETS.authorPhoto}
                    alt="Amanah Saais"
                    loading="eager"
                    className="as-about-portrait-img"
                    referrerPolicy="no-referrer"
                  />
                </figure>
              </div>

              <div className="as-page-folio-foot" aria-hidden="true">
                <BrandOrnament variant="folio" />
              </div>
            </div>

            {/* Center Spine Gutter */}
            <div className="as-spread-spine" aria-hidden="true">
              <div className="as-spine-ribbon" />
            </div>

            {/* Right Page (Recto): Author Biography */}
            <div className="as-spread-page as-spread-recto">
              <div className="as-page-folio-head">
                <span>Bio</span>
                <span className="as-folio-rule" />
                <span>II</span>
              </div>

              <div className="as-about-copy-col">
                <span className="as-eyebrow">Bio</span>
                <h2 className="as-section-title">
                  A novelist, writer, and poet creating worlds that feel close enough to touch.
                </h2>

                <p className="as-book-dropcap-prose">
                  Amanah Saais is a novelist, poet, and storyteller drawn to immersive
                  worlds, unforgettable characters, and stories that stay with readers
                  after the final page.
                </p>

                <p className="as-editorial-prose">
                  Her writing blends imagination with emotion, exploring the
                  extraordinary hidden within ordinary moments. Across genres, she
                  writes with one clear aim: to captivate the heart and ignite the
                  imagination.
                </p>

                <p className="as-editorial-prose">
                  From fantasy novels to forthcoming ebooks and poetry, her growing
                  library brings together stories where mystery, faith, romance, and
                  courage collide.
                </p>

                <div className="as-about-cta-row">
                  <Link href="/books" className="as-btn as-btn-gold">
                    <span aria-hidden="true">↻</span>
                    <span>More Books</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* Services Manuscript Leaves Section */}
      <section className="as-section">
        <div className="as-container">
          <div className="as-section-header-split as-reveal">
            <div>
              <h2 className="as-section-title">What I can do for you</h2>
            </div>
            <span className="as-section-side-note">Services</span>
          </div>

          <div className="as-themes-grid">
            {aboutServices.map((item) => (
              <article
                key={item.title}
                className={`as-service-leaf ${item.muted ? 'is-muted' : ''}`}
              >
                <div className="as-leaf-corner-fold" aria-hidden="true" />
                <div className="as-theme-card-top">
                  <span className="as-theme-num">{item.number}</span>
                  <span className="as-leaf-ornament" aria-hidden="true">✦</span>
                </div>
                <h3 className="as-theme-title">{item.title}</h3>
                <p className="as-theme-desc">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* Reader Review Book Leaf Section */}
      <section className="as-section">
        <div className="as-container">
          <div className="as-reviews-box as-reveal">
            <span className="as-eyebrow">Reviews</span>
            <h2 className="as-section-title">What readers say</h2>

            <div className="as-review-slider">
              <button
                type="button"
                className="as-slider-arrow"
                aria-label="Previous review"
                onClick={() => setReviewTurn((prev) => prev - 1)}
              >
                ←
              </button>

              <blockquote
                key={reviewTurn}
                className="as-review-quote-block as-page-turn-anim"
              >
                <p className="as-review-quote-text">{currentReview.quote}</p>
                <cite className="as-review-cite">
                  <strong>{currentReview.author}</strong>
                  <span className="as-sep" aria-hidden="true">·</span>
                  <span>{currentReview.context}</span>
                </cite>
              </blockquote>

              <button
                type="button"
                className="as-slider-arrow"
                aria-label="Next review"
                onClick={() => setReviewTurn((prev) => prev + 1)}
              >
                →
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
