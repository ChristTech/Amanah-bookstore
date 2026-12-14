'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { type Book } from '@/data/catalogue';
import { computeEffectivePricing } from '@/lib/pricing';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

interface BookCardProps {
  book: Book;
  index?: number;
}

export default function BookCard({ book }: BookCardProps) {
  const { openPurchaseModal, openSampleModal } = useTheme();
  const { storeSettings } = useCatalogue();
  const pricing = computeEffectivePricing(book, storeSettings);

  return (
    <article className="as-book-card is-visible">
      {/* 3D Physical Hardcover Book Stage */}
      <div className="as-book-cover-stage">
        {pricing.hasDiscount && !book.comingSoon && (
          <span className="as-sale-ribbon">{pricing.badgeLabel}</span>
        )}
        <Link
          href={book.href}
          className="as-3d-book-scene"
          aria-label={`View ${book.title} ${book.subtitle}`}
        >
          <div className="as-3d-book">
            {/* Inner Cream Page Leaf Revealed When Cover Opens on Hover */}
            <div className="as-3d-book-inner-page" aria-hidden="true">
              <div className="as-inner-page-lines">
                <span className="as-inner-page-title">{book.volume}</span>
                <span className="as-inner-page-rule" />
                <span className="as-inner-page-ornament">
                  <BrandOrnament variant="inner-page" />
                </span>
              </div>
            </div>

            {/* 3D Right Paper Block Edge */}
            <div className="as-3d-book-pages" aria-hidden="true" />

            {/* 3D Left Book Spine */}
            <div className="as-3d-book-spine" aria-hidden="true" />

            {/* Front Hardcover */}
            <div className="as-3d-book-front">
              <img
                src={book.image}
                alt={`${book.title} ${book.subtitle}`}
                loading="lazy"
                decoding="async"
                className="as-book-cover-img"
                referrerPolicy="no-referrer"
              />
              <div className="as-book-spine-groove" aria-hidden="true" />
              <div className="as-book-light-sheen" aria-hidden="true" />
            </div>
          </div>
        </Link>

        {book.comingSoon ? (
          <span className="as-book-coming-badge">Coming soon</span>
        ) : (
          <button
            type="button"
            className="as-book-sample-float"
            onClick={() => openSampleModal(book)}
          >
            Read sample
          </button>
        )}
      </div>

      <div className="as-book-gold-line" aria-hidden="true" />

      <div className="as-book-body">
        <p className="as-unboxed-meta">
          <span>{book.volume}</span>
          <span className="as-sep" aria-hidden="true">·</span>
          <span>{book.category}</span>
        </p>

        <h3 className="as-book-title">
          <Link href={book.href}>
            {book.title}
            {book.subtitle && book.subtitle !== 'Ebook' && (
              <span className="as-book-subtitle-inline"> — {book.subtitle}</span>
            )}
          </Link>
        </h3>

        <div className="as-book-price-line">
          <strong className="as-book-price">{pricing.formattedFinalNgn}</strong>
          {pricing.hasDiscount && (
            <span className="as-price-strike">{pricing.formattedBaseNgn}</span>
          )}
          <span className="as-sep" aria-hidden="true">·</span>
          <em className="as-book-usd">{pricing.formattedFinalUsd}</em>
        </div>

        <div className="as-book-actions">
          {book.comingSoon ? (
            <Link href={book.href} className="as-btn as-btn-outline as-btn-sm as-btn-full">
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
    </article>
  );
}
