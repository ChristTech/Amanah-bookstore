'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { type Book, type DiscountCode } from '@/data/catalogue';
import {
  computeEffectivePricing,
  formatNgn,
  validateDiscountCode,
} from '@/lib/pricing';

export default function PurchaseModal() {
  const { purchaseBook, closePurchaseModal, openSampleModal } = useTheme();
  if (!purchaseBook) return null;

  return (
    <PurchaseModalDialog
      key={purchaseBook.id}
      purchaseBook={purchaseBook}
      closePurchaseModal={closePurchaseModal}
      openSampleModal={openSampleModal}
    />
  );
}

function PurchaseModalDialog({
  purchaseBook,
  closePurchaseModal,
  openSampleModal,
}: {
  purchaseBook: Book;
  closePurchaseModal: () => void;
  openSampleModal: (book: Book) => void;
}) {
  const { storeSettings, activeDiscounts } = useCatalogue();
  const [promoInput, setPromoInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCode | null>(null);
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePurchaseModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closePurchaseModal]);

  const pricing = computeEffectivePricing(purchaseBook, storeSettings, appliedDiscount);

  const handleApplyPromo = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = validateDiscountCode(promoInput, activeDiscounts, purchaseBook.id);
    if (!res.valid || !res.discount) {
      setAppliedDiscount(null);
      setPromoError(res.reason || 'Invalid discount code.');
      return;
    }
    setPromoError('');
    setAppliedDiscount(res.discount);
  };

  return (
    <div className="as-modal-backdrop">
      <button
        type="button"
        className="as-backdrop-dismiss"
        onClick={closePurchaseModal}
        aria-label="Close modal"
      />
      <dialog
        open
        className="as-modal-card as-bookplate-modal"
        aria-modal="true"
        aria-labelledby="purchase-modal-title"
      >
        <div className="as-bookplate-bookmark" aria-hidden="true" />

        <button
          type="button"
          className="as-modal-close"
          onClick={closePurchaseModal}
          aria-label="Close"
        >
          ✕
        </button>

        <div className="as-modal-book-header">
          <div className="as-modal-cover-wrap">
            <img
              src={purchaseBook.image}
              alt={`${purchaseBook.title} ${purchaseBook.subtitle}`}
              className="as-modal-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="as-modal-book-info">
            <p className="as-unboxed-meta">
              <span>{purchaseBook.volume}</span>
              <span className="as-sep" aria-hidden="true">·</span>
              <span>{purchaseBook.category}</span>
            </p>
            <h2 id="purchase-modal-title" className="as-modal-title">
              {purchaseBook.title}
            </h2>
            <p className="as-modal-subtitle">{purchaseBook.subtitle}</p>

            <div className="as-modal-price-row">
              <strong className="as-price-main">{pricing.formattedFinalNgn}</strong>
              {pricing.hasDiscount && (
                <span className="as-price-strike">{pricing.formattedBaseNgn}</span>
              )}
              <span className="as-sep" aria-hidden="true">·</span>
              <em className="as-price-usd">{pricing.formattedFinalUsd}</em>
            </div>

            {pricing.hasDiscount && (
              <p className="as-modal-discount-note">
                {pricing.badgeLabel} · Save {formatNgn(pricing.savingsNgn)}
              </p>
            )}
          </div>
        </div>

        <div className="as-gold-rule" />

        {!purchaseBook.comingSoon && (
          <form className="as-promo-box" onSubmit={handleApplyPromo}>
            <label htmlFor="promo-code-input" className="as-promo-label">
              Have a discount code?
            </label>
            <div className="as-promo-row">
              <input
                id="promo-code-input"
                type="text"
                value={promoInput}
                onChange={(e) => {
                  setPromoInput(e.target.value.toUpperCase());
                  if (promoError) setPromoError('');
                }}
                placeholder="Enter promo code"
                maxLength={32}
                className="as-input as-promo-input"
              />
              <button type="submit" className="as-btn as-btn-outline as-btn-sm">
                Apply
              </button>
              {appliedDiscount && (
                <button
                  type="button"
                  className="as-btn as-btn-outline as-btn-sm"
                  onClick={() => {
                    setAppliedDiscount(null);
                    setPromoInput('');
                    setPromoError('');
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            {promoError && <p className="as-promo-error" role="alert">{promoError}</p>}
            {appliedDiscount && (
              <output className="as-promo-success">
                Code <strong>{appliedDiscount.code}</strong> applied ({appliedDiscount.title}).
              </output>
            )}
          </form>
        )}

        {!purchaseBook.comingSoon ? (
          <div className="as-storefront-list">
            {purchaseBook.paystackUrl && (
              <a
                href={purchaseBook.paystackUrl}
                target="_blank"
                rel="noreferrer"
                className="as-storefront-card"
              >
                <div className="as-storefront-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <rect width="20" height="14" x="2" y="5" rx="2" />
                    <line x1="2" x2="22" y1="10" y2="10" />
                  </svg>
                </div>
                <div className="as-storefront-copy">
                  <strong>Buy on Paystack</strong>
                  <span>{pricing.formattedFinalNgn} · {pricing.formattedFinalUsd}</span>
                </div>
                <span className="as-storefront-arrow" aria-hidden="true">↗</span>
              </a>
            )}

            {purchaseBook.selarUrl && (
              <a
                href={purchaseBook.selarUrl}
                target="_blank"
                rel="noreferrer"
                className="as-storefront-card"
              >
                <div className="as-storefront-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                    <path d="M3 6h18" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                </div>
                <div className="as-storefront-copy">
                  <strong>Buy on Selar</strong>
                  <span>{pricing.formattedFinalNgn} · {pricing.formattedFinalUsd}</span>
                </div>
                <span className="as-storefront-arrow" aria-hidden="true">↗</span>
              </a>
            )}

            {purchaseBook.amazonUrl && (
              <a
                href={purchaseBook.amazonUrl}
                target="_blank"
                rel="noreferrer"
                className="as-storefront-card"
              >
                <div className="as-storefront-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                  </svg>
                </div>
                <div className="as-storefront-copy">
                  <strong>Buy on Amazon</strong>
                  <span>{pricing.formattedFinalNgn} · {pricing.formattedFinalUsd}</span>
                </div>
                <span className="as-storefront-arrow" aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        ) : (
          <div className="as-preorder-pending-box">
            <p className="as-preorder-pending-title">Preorder coming soon</p>
            <p className="as-preorder-pending-sub">Preorders are not open yet.</p>
          </div>
        )}

        <div className="as-modal-footer">
          {!purchaseBook.comingSoon && (
            <button
              type="button"
              className="as-text-action"
              onClick={() => openSampleModal(purchaseBook)}
            >
              <span>Read sample</span>
            </button>
          )}
          <Link
            href={purchaseBook.href}
            className="as-text-action as-text-action-gold"
            onClick={closePurchaseModal}
          >
            {purchaseBook.volume} →
          </Link>
        </div>
      </dialog>
    </div>
  );
}
