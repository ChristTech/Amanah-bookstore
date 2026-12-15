import {
  DEFAULT_STORE_SETTINGS,
  type Book,
  type DiscountCode,
  type StoreSettings,
} from '../data/catalogue';

export interface EffectivePricing {
  baseNgn: number;
  baseUsd: number;
  finalNgn: number;
  finalUsd: number;
  savingsNgn: number;
  effectivePercent: number;
  hasDiscount: boolean;
  badgeLabel: string;
  formattedBaseNgn: string;
  formattedFinalNgn: string;
  formattedBaseUsd: string;
  formattedFinalUsd: string;
}

export interface DiscountValidationResult {
  valid: boolean;
  discount?: DiscountCode;
  reason?: string;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function roundUsd(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatNgn(amount: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  return `₦${safe.toLocaleString('en-NG')}`;
}

export function formatUsd(amount: number): string {
  const safe = Math.max(0, roundUsd(Number.isFinite(amount) ? amount : 0));
  return `approx. $${safe.toFixed(2)}`;
}

export function calculateUsdFromNgn(ngn: number, rate: number): number {
  const safeRate = rate > 0 && Number.isFinite(rate) ? rate : DEFAULT_STORE_SETTINGS.ngnPerUsdRate;
  const safeNgn = Math.max(0, Number.isFinite(ngn) ? ngn : 0);
  return roundUsd(safeNgn / safeRate);
}

export function sanitizeMediaUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 1000);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed.slice(0, 1000);
    }
  } catch {
    return '';
  }
  return '';
}

export function slugifyId(input: string, maxLen = 80): string {
  const base = (input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen);
  return base || `item-${Date.now()}`;
}

export function normalizePromoCode(input: string): string {
  return (input || '')
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

export function isDirectAudioUrl(url: string): boolean {
  const safe = sanitizeMediaUrl(url);
  if (!safe) return false;
  let cleanPath = safe.split('?')[0].toLowerCase();
  try {
    cleanPath = decodeURIComponent(cleanPath);
  } catch {
    // Keep raw lowercased path when malformed percent-encoding appears
  }
  return (
    cleanPath.endsWith('.mp3') ||
    cleanPath.endsWith('.m4a') ||
    cleanPath.endsWith('.wav') ||
    cleanPath.endsWith('.ogg') ||
    cleanPath.endsWith('.aac') ||
    cleanPath.endsWith('.webm')
  );
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const paddedSecs = String(secs).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${paddedSecs}`;
  }
  return `${mins}:${paddedSecs}`;
}

export function normalizeAdminEmail(raw: string): string {
  return (raw || '').trim().toLowerCase();
}

export function isValidAdminEmail(email: string): boolean {
  const normalized = normalizeAdminEmail(email);
  return (
    normalized.length >= 3 &&
    normalized.length <= 200 &&
    /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(normalized)
  );
}

export function validateDiscountCode(
  rawCode: string,
  discounts: DiscountCode[],
  bookId: string,
  todayIso: string = new Date().toISOString().slice(0, 10)
): DiscountValidationResult {
  const normalized = normalizePromoCode(rawCode);
  if (!normalized) {
    return { valid: false, reason: 'Enter a discount code first.' };
  }

  const found = discounts.find((d) => normalizePromoCode(d.code) === normalized);
  if (!found) {
    return { valid: false, reason: 'Discount code not recognized.' };
  }

  if (!found.active) {
    return { valid: false, reason: 'This discount code is currently inactive.' };
  }

  if (found.expiresAt && found.expiresAt.trim() !== '' && found.expiresAt < todayIso) {
    return { valid: false, reason: 'This discount code has expired.' };
  }

  if (found.appliesTo !== 'all' && found.appliesTo !== bookId) {
    return { valid: false, reason: 'This code does not apply to this book.' };
  }

  return { valid: true, discount: found };
}

export function computeEffectivePricing(
  book: Pick<Book, 'id' | 'priceNgn' | 'priceUsd' | 'discountPercent' | 'discountLabel'>,
  settings: StoreSettings = DEFAULT_STORE_SETTINGS,
  appliedDiscount?: DiscountCode | null
): EffectivePricing {
  const baseNgn = Math.max(
    0,
    Math.round(
      typeof book.priceNgn === 'number' && Number.isFinite(book.priceNgn)
        ? book.priceNgn
        : settings.defaultPriceNgn
    )
  );

  const baseUsd =
    typeof book.priceUsd === 'number' && Number.isFinite(book.priceUsd) && book.priceUsd > 0
      ? roundUsd(book.priceUsd)
      : calculateUsdFromNgn(baseNgn, settings.ngnPerUsdRate);

  const bookDiscount = clamp(book.discountPercent ?? 0, 0, 95);
  const globalDiscount = clamp(settings.globalDiscountPercent ?? 0, 0, 95);

  const autoPercent = Math.max(bookDiscount, globalDiscount);
  let badgeLabel = '';

  if (autoPercent > 0) {
    const customLabel =
      bookDiscount >= globalDiscount
        ? (book.discountLabel || '').trim()
        : (settings.globalDiscountLabel || '').trim();
    badgeLabel = customLabel ? `${autoPercent}% OFF · ${customLabel}` : `${autoPercent}% OFF`;
  }

  let currentNgn =
    autoPercent > 0 ? Math.max(0, Math.round(baseNgn * (1 - autoPercent / 100))) : baseNgn;

  const couponApplies =
    appliedDiscount &&
    appliedDiscount.active &&
    (appliedDiscount.appliesTo === 'all' || appliedDiscount.appliesTo === book.id);

  if (couponApplies && appliedDiscount) {
    if (appliedDiscount.type === 'percent') {
      const pct = clamp(appliedDiscount.value, 0, 95);
      currentNgn = Math.max(0, Math.round(currentNgn * (1 - pct / 100)));
      badgeLabel = `${appliedDiscount.code} (${pct}% OFF)`;
    } else {
      const fixed = Math.max(0, Math.round(appliedDiscount.value));
      currentNgn = Math.max(0, currentNgn - fixed);
      badgeLabel = `${appliedDiscount.code} (-${formatNgn(fixed)})`;
    }
  }

  const finalNgn = Math.min(baseNgn, Math.max(0, currentNgn));
  const savingsNgn = Math.max(0, baseNgn - finalNgn);
  const effectivePercent = baseNgn > 0 ? Math.round((savingsNgn / baseNgn) * 100) : 0;
  const finalUsd = baseNgn > 0 ? roundUsd(baseUsd * (finalNgn / baseNgn)) : 0;

  return {
    baseNgn,
    baseUsd,
    finalNgn,
    finalUsd,
    savingsNgn,
    effectivePercent,
    hasDiscount: savingsNgn > 0,
    badgeLabel,
    formattedBaseNgn: formatNgn(baseNgn),
    formattedFinalNgn: formatNgn(finalNgn),
    formattedBaseUsd: formatUsd(baseUsd),
    formattedFinalUsd: formatUsd(finalUsd),
  };
}
