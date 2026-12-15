import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateUsdFromNgn,
  computeEffectivePricing,
  formatNgn,
  formatUsd,
  formatAudioTime,
  isDirectAudioUrl,
  isValidAdminEmail,
  normalizeAdminEmail,
  normalizePromoCode,
  sanitizeMediaUrl,
  slugifyId,
  validateDiscountCode,
} from './pricing';
import { DEFAULT_STORE_SETTINGS, type DiscountCode } from '../data/catalogue';

void test('formatNgn and formatUsd format currencies cleanly', () => {
  assert.equal(formatNgn(15000), '₦15,000');
  assert.equal(formatUsd(11.34), 'approx. $11.34');
  assert.equal(calculateUsdFromNgn(15000, 1500), 10);
});

void test('computeEffectivePricing falls back to store default prices when book has no override', () => {
  const result = computeEffectivePricing({ id: 'book-one' }, DEFAULT_STORE_SETTINGS);
  assert.equal(result.baseNgn, 15000);
  assert.equal(result.finalNgn, 15000);
  assert.equal(result.hasDiscount, false);
  assert.equal(result.formattedFinalNgn, '₦15,000');
});

void test('computeEffectivePricing applies higher of per-book or storewide discount', () => {
  const storeOnSale = {
    ...DEFAULT_STORE_SETTINGS,
    globalDiscountPercent: 10,
    globalDiscountLabel: 'Holiday Sale',
  };

  const bookHigher = computeEffectivePricing(
    { id: 'book-one', priceNgn: 20000, priceUsd: 15, discountPercent: 25, discountLabel: 'Launch Offer' },
    storeOnSale
  );
  assert.equal(bookHigher.finalNgn, 15000);
  assert.equal(bookHigher.effectivePercent, 25);
  assert.equal(bookHigher.badgeLabel, '25% OFF · Launch Offer');
  assert.equal(bookHigher.finalUsd, 11.25);

  const globalHigher = computeEffectivePricing(
    { id: 'book-two', priceNgn: 15000, priceUsd: 11.34, discountPercent: 5 },
    storeOnSale
  );
  assert.equal(globalHigher.finalNgn, 13500);
  assert.equal(globalHigher.badgeLabel, '10% OFF · Holiday Sale');
});

void test('validateDiscountCode enforces active, expiry, and book targeting', () => {
  const discounts: DiscountCode[] = [
    {
      id: 'd1',
      code: 'BELTAH20',
      title: '20% Off Everything',
      type: 'percent',
      value: 20,
      appliesTo: 'all',
      active: true,
      expiresAt: '2027-01-01',
    },
    {
      id: 'd2',
      code: 'EXPIRED10',
      title: 'Old Code',
      type: 'percent',
      value: 10,
      appliesTo: 'all',
      active: true,
      expiresAt: '2025-01-01',
    },
    {
      id: 'd3',
      code: 'BOOK1FLAT',
      title: '3000 Off Book One',
      type: 'fixed_ngn',
      value: 3000,
      appliesTo: 'book-one',
      active: true,
      expiresAt: '',
    },
  ];

  const ok = validateDiscountCode(' beltah20 ', discounts, 'book-two', '2026-12-11');
  assert.equal(ok.valid, true);
  assert.equal(ok.discount?.code, 'BELTAH20');

  const expired = validateDiscountCode('EXPIRED10', discounts, 'book-one', '2026-12-11');
  assert.equal(expired.valid, false);
  assert.match(expired.reason || '', /expired/i);

  const wrongBook = validateDiscountCode('BOOK1FLAT', discounts, 'book-two', '2026-12-11');
  assert.equal(wrongBook.valid, false);

  const rightBook = validateDiscountCode('BOOK1FLAT', discounts, 'book-one', '2026-12-11');
  assert.equal(rightBook.valid, true);

  const priced = computeEffectivePricing(
    { id: 'book-one', priceNgn: 15000, priceUsd: 11.34 },
    DEFAULT_STORE_SETTINGS,
    rightBook.discount
  );
  assert.equal(priced.finalNgn, 12000);
  assert.equal(priced.savingsNgn, 3000);
  assert.equal(priced.hasDiscount, true);
});

void test('sanitizeMediaUrl blocks XSS schemes and allows safe relative/HTTPS URLs', () => {
  assert.equal(sanitizeMediaUrl('/book-one-original.webp'), '/book-one-original.webp');
  assert.equal(sanitizeMediaUrl('https://paystack.shop/pay/abc'), 'https://paystack.shop/pay/abc');
  assert.equal(sanitizeMediaUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeMediaUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeMediaUrl('//evil.com/x.png'), '');
});

void test('slugifyId, normalizePromoCode, and isDirectAudioUrl behave deterministically', () => {
  assert.equal(slugifyId('Book Three: Midnight Tides!'), 'book-three-midnight-tides');
  assert.equal(normalizePromoCode(' island-20! '), 'ISLAND-20');
  assert.equal(isDirectAudioUrl('https://cdn.example.com/ep1.mp3?token=123'), true);
  assert.equal(
    isDirectAudioUrl(
      'https://firebasestorage.googleapis.com/v0/b/amanah-saais.firebasestorage.app/o/podcasts%2Fep1.mp3?alt=media'
    ),
    true
  );
  assert.equal(isDirectAudioUrl('https://open.spotify.com/episode/abc'), false);
  assert.equal(formatAudioTime(0), '0:00');
  assert.equal(formatAudioTime(65), '1:05');
  assert.equal(formatAudioTime(3661), '1:01:01');
  assert.equal(formatAudioTime(-5), '0:00');
  assert.equal(formatAudioTime(Number.NaN), '0:00');
});

void test('normalizeAdminEmail and isValidAdminEmail enforce normalized valid email keys', () => {
  assert.equal(normalizeAdminEmail('  Amanah.Saais+Books@Gmail.COM '), 'amanah.saais+books@gmail.com');
  assert.equal(isValidAdminEmail('Amanah.Saais@gmail.com'), true);
  assert.equal(isValidAdminEmail('client_team@author-site.co.uk'), true);
  assert.equal(isValidAdminEmail('not-an-email'), false);
  assert.equal(isValidAdminEmail('bad/slash@gmail.com'), false);
  assert.equal(isValidAdminEmail('user@localhost'), false);
  assert.equal(isValidAdminEmail(''), false);
});
