'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { Book, StoreSettings } from '@/data/catalogue';
import {
  calculateUsdFromNgn,
  computeEffectivePricing,
  sanitizeMediaUrl,
  slugifyId,
} from '@/lib/pricing';
import { deleteBook, saveBook } from '@/lib/studioRepository';

interface BooksManagerProps {
  books: Book[];
  storeSettings: StoreSettings;
  onChanged: () => Promise<void>;
}

const COVER_PRESETS = [
  { label: 'Book One', url: '/book-one-original.webp' },
  { label: 'Book Two', url: '/book-two-original.webp' },
  { label: 'She-Wolf', url: '/the-she-wolf-breathes-original.webp' },
  { label: 'Storm Kissed', url: '/storm-kissed-original.webp' },
  { label: 'Hellflames', url: '/hellflames-original.webp' },
];

interface BookFormState {
  id: string;
  title: string;
  subtitle: string;
  volume: string;
  category: string;
  date: string;
  image: string;
  description: string;
  excerpt: string;
  pdf: string;
  amazonUrl: string;
  paystackUrl: string;
  selarUrl: string;
  comingSoon: boolean;
  published: boolean;
  priceNgn: string;
  priceUsd: string;
  discountPercent: string;
  discountLabel: string;
  sortOrder: string;
}

function emptyForm(storeSettings: StoreSettings, nextOrder: number): BookFormState {
  return {
    id: '',
    title: '',
    subtitle: '',
    volume: `Book ${nextOrder + 1}`,
    category: 'Novel',
    date: '',
    image: '/book-one-original.webp',
    description: '',
    excerpt: '',
    pdf: '',
    amazonUrl: '',
    paystackUrl: '',
    selarUrl: '',
    comingSoon: false,
    published: true,
    priceNgn: String(storeSettings.defaultPriceNgn),
    priceUsd: String(storeSettings.defaultPriceUsd),
    discountPercent: '0',
    discountLabel: '',
    sortOrder: String(nextOrder),
  };
}

function bookToForm(book: Book, storeSettings: StoreSettings): BookFormState {
  return {
    id: book.id,
    title: book.title,
    subtitle: book.subtitle || '',
    volume: book.volume || '',
    category: book.category || 'Novel',
    date: book.date || '',
    image: book.image || '/book-one-original.webp',
    description: book.description || '',
    excerpt: book.excerpt || '',
    pdf: book.pdf || '',
    amazonUrl: book.amazonUrl || '',
    paystackUrl: book.paystackUrl || '',
    selarUrl: book.selarUrl || '',
    comingSoon: Boolean(book.comingSoon),
    published: book.published !== false,
    priceNgn: String(book.priceNgn ?? storeSettings.defaultPriceNgn),
    priceUsd: String(book.priceUsd ?? storeSettings.defaultPriceUsd),
    discountPercent: String(book.discountPercent ?? 0),
    discountLabel: book.discountLabel || '',
    sortOrder: String(book.sortOrder ?? 0),
  };
}

export default function BooksManager({
  books,
  storeSettings,
  onChanged,
}: BooksManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<BookFormState>(() => emptyForm(storeSettings, books.length));
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const openCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setForm(emptyForm(storeSettings, books.length));
    setFeedback(null);
  };

  const openEdit = (book: Book) => {
    setIsCreating(false);
    setEditingId(book.id);
    setForm(bookToForm(book, storeSettings));
    setFeedback(null);
  };

  const closeEditor = () => {
    setIsCreating(false);
    setEditingId(null);
  };

  const handlePriceNgnChange = (value: string) => {
    const num = Number(value);
    const nextUsd =
      Number.isFinite(num) && num >= 0
        ? String(calculateUsdFromNgn(num, storeSettings.ngnPerUsdRate))
        : form.priceUsd;
    setForm((prev) => ({ ...prev, priceNgn: value, priceUsd: nextUsd }));
  };

  const handleSave = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const targetId = editingId || slugifyId(form.id || form.title, 128);
      await saveBook(
        {
          id: targetId,
          title: form.title,
          subtitle: form.subtitle,
          volume: form.volume,
          category: form.category,
          date: form.date,
          image: form.image,
          description: form.description,
          excerpt: form.excerpt,
          pdf: form.pdf,
          amazonUrl: form.amazonUrl,
          paystackUrl: form.paystackUrl,
          selarUrl: form.selarUrl,
          comingSoon: form.comingSoon,
          published: form.published,
          priceNgn: Number(form.priceNgn) || 0,
          priceUsd: Number(form.priceUsd) || 0,
          discountPercent: Number(form.discountPercent) || 0,
          discountLabel: form.discountLabel,
          sortOrder: Number(form.sortOrder) || 0,
        },
        Boolean(editingId)
      );
      await onChanged();
      setFeedback({
        type: 'success',
        text: editingId ? 'Book updated and synced to storefront.' : 'New book published to catalogue.',
      });
      closeEditor();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save book.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (bookId: string) => {
    setFeedback(null);
    try {
      await deleteBook(bookId);
      setConfirmDeleteId(null);
      await onChanged();
      setFeedback({ type: 'success', text: 'Book removed from database.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete book.',
      });
    }
  };

  const showEditor = isCreating || Boolean(editingId);
  const safePreviewImage = sanitizeMediaUrl(form.image) || '/book-one-original.webp';

  return (
    <div className="as-studio-panel">
      <div className="as-studio-panel-head">
        <div>
          <span className="as-eyebrow">Catalogue</span>
          <h2 className="as-studio-panel-title">Books & Editions</h2>
        </div>
        {!showEditor && (
          <button type="button" className="as-btn as-btn-gold as-btn-sm" onClick={openCreate}>
            + Upload Book
          </button>
        )}
      </div>

      {feedback && (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={
            feedback.type === 'success'
              ? 'as-form-feedback as-form-feedback-success'
              : 'as-form-feedback as-form-feedback-error'
          }
        >
          {feedback.text}
        </p>
      )}

      {showEditor ? (
        <form className="as-studio-form" onSubmit={handleSave}>
          <div className="as-studio-form-header">
            <h3>{editingId ? `Editing: ${form.title || editingId}` : 'Upload New Book'}</h3>
            <button type="button" className="as-btn as-btn-outline as-btn-sm" onClick={closeEditor}>
              Cancel
            </button>
          </div>

          <div className="as-studio-form-grid">
            <div className="as-form-group">
              <label htmlFor="book-title" className="as-form-label">Book Title *</label>
              <input
                id="book-title"
                type="text"
                required
                maxLength={160}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Arcane du Beltah: Island Nights"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-subtitle" className="as-form-label">Subtitle / Part</label>
              <input
                id="book-subtitle"
                type="text"
                maxLength={120}
                value={form.subtitle}
                onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                placeholder="e.g. Part Three"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-volume" className="as-form-label">Volume Label *</label>
              <input
                id="book-volume"
                type="text"
                required
                maxLength={80}
                value={form.volume}
                onChange={(e) => setForm((p) => ({ ...p, volume: e.target.value }))}
                placeholder="e.g. Book Three"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-category" className="as-form-label">Category *</label>
              <input
                id="book-category"
                type="text"
                required
                maxLength={60}
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="Novel, Ebook, Poetry"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-slug" className="as-form-label">URL Slug (ID)</label>
              <input
                id="book-slug"
                type="text"
                disabled={Boolean(editingId)}
                maxLength={128}
                value={form.id}
                onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
                placeholder="Auto-generated from title if empty"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-date" className="as-form-label">Release Date</label>
              <input
                id="book-date"
                type="text"
                maxLength={40}
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                placeholder="e.g. June 15, 2026"
                className="as-input"
              />
            </div>
          </div>

          <div className="as-studio-divider" />

          <div className="as-studio-form-grid as-studio-pricing-grid">
            <div className="as-form-group">
              <label htmlFor="book-price-ngn" className="as-form-label">Price (NGN ₦) *</label>
              <input
                id="book-price-ngn"
                type="number"
                min={0}
                max={10000000}
                required
                value={form.priceNgn}
                onChange={(e) => handlePriceNgnChange(e.target.value)}
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-price-usd" className="as-form-label">Approx. Price (USD $)</label>
              <input
                id="book-price-usd"
                type="number"
                min={0}
                max={10000}
                step="0.01"
                value={form.priceUsd}
                onChange={(e) => setForm((p) => ({ ...p, priceUsd: e.target.value }))}
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-discount-pct" className="as-form-label">Book Discount (%)</label>
              <input
                id="book-discount-pct"
                type="number"
                min={0}
                max={95}
                value={form.discountPercent}
                onChange={(e) => setForm((p) => ({ ...p, discountPercent: e.target.value }))}
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-discount-label" className="as-form-label">Discount Badge Label</label>
              <input
                id="book-discount-label"
                type="text"
                maxLength={60}
                value={form.discountLabel}
                onChange={(e) => setForm((p) => ({ ...p, discountLabel: e.target.value }))}
                placeholder="e.g. Launch Offer"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-sort" className="as-form-label">Display Order</label>
              <input
                id="book-sort"
                type="number"
                min={0}
                max={9999}
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                className="as-input"
              />
            </div>
          </div>

          <div className="as-studio-divider" />

          <div className="as-studio-cover-row">
            <img
              src={safePreviewImage}
              alt="Book cover preview"
              className="as-studio-cover-preview"
              referrerPolicy="no-referrer"
            />
            <div className="as-studio-cover-fields">
              <div className="as-form-group">
                <label htmlFor="book-image" className="as-form-label">Cover Image URL or Asset Path *</label>
                <input
                  id="book-image"
                  type="text"
                  required
                  maxLength={500}
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://... or /book-one-original.webp"
                  className="as-input"
                />
              </div>
              <div className="as-studio-presets">
                <span>Quick covers:</span>
                {COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    className="as-studio-preset-btn"
                    onClick={() => setForm((p) => ({ ...p, image: preset.url }))}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="as-studio-form-grid">
            <div className="as-form-group">
              <label htmlFor="book-paystack" className="as-form-label">Paystack Checkout URL</label>
              <input
                id="book-paystack"
                type="url"
                maxLength={1000}
                value={form.paystackUrl}
                onChange={(e) => setForm((p) => ({ ...p, paystackUrl: e.target.value }))}
                placeholder="https://paystack.shop/pay/..."
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-selar" className="as-form-label">Selar Checkout URL</label>
              <input
                id="book-selar"
                type="url"
                maxLength={1000}
                value={form.selarUrl}
                onChange={(e) => setForm((p) => ({ ...p, selarUrl: e.target.value }))}
                placeholder="https://selar.com/..."
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-amazon" className="as-form-label">Amazon Store URL</label>
              <input
                id="book-amazon"
                type="url"
                maxLength={1000}
                value={form.amazonUrl}
                onChange={(e) => setForm((p) => ({ ...p, amazonUrl: e.target.value }))}
                placeholder="https://www.amazon.com/..."
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="book-pdf" className="as-form-label">Sample PDF URL</label>
              <input
                id="book-pdf"
                type="text"
                maxLength={500}
                value={form.pdf}
                onChange={(e) => setForm((p) => ({ ...p, pdf: e.target.value }))}
                placeholder="/excerpts/... or https://..."
                className="as-input"
              />
            </div>
          </div>

          <div className="as-form-group">
            <label htmlFor="book-description" className="as-form-label">
              Book Synopsis * (separate paragraphs with a blank line)
            </label>
            <textarea
              id="book-description"
              required
              rows={6}
              maxLength={6000}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Write the full book description..."
              className="as-input as-textarea"
            />
          </div>

          <div className="as-form-group">
            <label htmlFor="book-excerpt" className="as-form-label">Sample Excerpt</label>
            <textarea
              id="book-excerpt"
              rows={4}
              maxLength={4000}
              value={form.excerpt}
              onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
              placeholder="Short sample passage shown in the Read Sample book spread..."
              className="as-input as-textarea"
            />
          </div>

          <div className="as-studio-checkbox-row">
            <label className="as-studio-check">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
              />
              <span>Published (visible to readers)</span>
            </label>

            <label className="as-studio-check">
              <input
                type="checkbox"
                checked={form.comingSoon}
                onChange={(e) => setForm((p) => ({ ...p, comingSoon: e.target.checked }))}
              />
              <span>Coming soon / Preorder mode</span>
            </label>
          </div>

          <div className="as-studio-form-actions">
            <button type="submit" className="as-btn as-btn-gold" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Publish Book'}
            </button>
            <button type="button" className="as-btn as-btn-outline" onClick={closeEditor}>
              Cancel
            </button>
          </div>
        </form>
      ) : books.length === 0 ? (
        <div className="as-studio-empty">
          <p>No books saved in Firestore yet. Import your default catalogue above or upload your first book.</p>
        </div>
      ) : (
        <div className="as-studio-list">
          {books.map((book) => {
            const pricing = computeEffectivePricing(book, storeSettings);
            return (
              <article key={book.id} className="as-studio-item-row">
                <img
                  src={book.image}
                  alt={book.title}
                  className="as-studio-item-thumb"
                  referrerPolicy="no-referrer"
                />
                <div className="as-studio-item-main">
                  <div className="as-studio-item-meta">
                    <span>{book.volume}</span>
                    <span className="as-sep" aria-hidden="true">·</span>
                    <span>{book.category}</span>
                    {book.published === false && (
                      <span className="as-studio-tag as-studio-tag-muted">Draft</span>
                    )}
                    {book.comingSoon && (
                      <span className="as-studio-tag">Coming soon</span>
                    )}
                    {pricing.hasDiscount && (
                      <span className="as-studio-tag as-studio-tag-gold">{pricing.badgeLabel}</span>
                    )}
                  </div>
                  <h3 className="as-studio-item-title">
                    {book.title}
                    {book.subtitle ? ` — ${book.subtitle}` : ''}
                  </h3>
                  <div className="as-studio-item-price">
                    <strong>{pricing.formattedFinalNgn}</strong>
                    {pricing.hasDiscount && (
                      <span className="as-price-strike">{pricing.formattedBaseNgn}</span>
                    )}
                    <span className="as-sep" aria-hidden="true">·</span>
                    <em>{pricing.formattedFinalUsd}</em>
                  </div>
                </div>

                <div className="as-studio-item-actions">
                  <Link href={book.href} className="as-btn as-btn-outline as-btn-sm">
                    View
                  </Link>
                  <button
                    type="button"
                    className="as-btn as-btn-outline as-btn-sm"
                    onClick={() => openEdit(book)}
                  >
                    Edit
                  </button>
                  {confirmDeleteId === book.id ? (
                    <>
                      <button
                        type="button"
                        className="as-btn as-btn-danger as-btn-sm"
                        onClick={() => handleDelete(book.id)}
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        className="as-btn as-btn-outline as-btn-sm"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Keep
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="as-btn as-btn-outline as-btn-sm"
                      onClick={() => setConfirmDeleteId(book.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
