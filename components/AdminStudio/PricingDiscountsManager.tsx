'use client';

import React, { useState } from 'react';
import type { Book, DiscountCode, StoreSettings } from '@/data/catalogue';
import {
  calculateUsdFromNgn,
  formatNgn,
  normalizePromoCode,
} from '@/lib/pricing';
import {
  applyPriceToAllBooks,
  deleteDiscountCode,
  saveDiscountCode,
  saveStoreSettings,
} from '@/lib/studioRepository';

interface PricingDiscountsManagerProps {
  books: Book[];
  discounts: DiscountCode[];
  storeSettings: StoreSettings;
  onChanged: () => Promise<void>;
}

interface DiscountFormState {
  id: string;
  code: string;
  title: string;
  type: 'percent' | 'fixed_ngn';
  value: string;
  appliesTo: string;
  active: boolean;
  expiresAt: string;
}

const EMPTY_DISCOUNT: DiscountFormState = {
  id: '',
  code: '',
  title: '',
  type: 'percent',
  value: '15',
  appliesTo: 'all',
  active: true,
  expiresAt: '',
};

interface SettingsFormState {
  defaultPriceNgn: string;
  defaultPriceUsd: string;
  ngnPerUsdRate: string;
  globalDiscountPercent: string;
  globalDiscountLabel: string;
  announcementText: string;
  announcementActive: boolean;
}

function settingsToForm(storeSettings: StoreSettings): SettingsFormState {
  return {
    defaultPriceNgn: String(storeSettings.defaultPriceNgn),
    defaultPriceUsd: String(storeSettings.defaultPriceUsd),
    ngnPerUsdRate: String(storeSettings.ngnPerUsdRate),
    globalDiscountPercent: String(storeSettings.globalDiscountPercent),
    globalDiscountLabel: storeSettings.globalDiscountLabel || '',
    announcementText: storeSettings.announcementText || '',
    announcementActive: Boolean(storeSettings.announcementActive),
  };
}

export default function PricingDiscountsManager({
  books,
  discounts,
  storeSettings,
  onChanged,
}: PricingDiscountsManagerProps) {
  const [settingsDraft, setSettingsDraft] = useState<SettingsFormState | null>(null);
  const settingsForm = settingsDraft ?? settingsToForm(storeSettings);

  const updateSettingsForm = (updater: (prev: SettingsFormState) => SettingsFormState) => {
    setSettingsDraft((prev) => updater(prev ?? settingsToForm(storeSettings)));
  };

  const [savingSettings, setSavingSettings] = useState(false);
  const [bulkApplying, setBulkApplying] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [discountForm, setDiscountForm] = useState<DiscountFormState>(EMPTY_DISCOUNT);
  const [editingDiscountId, setEditingDiscountId] = useState<string | null>(null);
  const [showDiscountForm, setShowDiscountForm] = useState(false);
  const [savingDiscount, setSavingDiscount] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [discountFeedback, setDiscountFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleDefaultNgnChange = (val: string) => {
    const ngn = Number(val);
    const rate = Number(settingsForm.ngnPerUsdRate) || storeSettings.ngnPerUsdRate;
    const nextUsd =
      Number.isFinite(ngn) && ngn >= 0 ? String(calculateUsdFromNgn(ngn, rate)) : settingsForm.defaultPriceUsd;
    updateSettingsForm((p) => ({ ...p, defaultPriceNgn: val, defaultPriceUsd: nextUsd }));
  };

  const handleRateChange = (val: string) => {
    const rate = Number(val);
    const ngn = Number(settingsForm.defaultPriceNgn) || 0;
    const nextUsd =
      Number.isFinite(rate) && rate > 0 ? String(calculateUsdFromNgn(ngn, rate)) : settingsForm.defaultPriceUsd;
    updateSettingsForm((p) => ({ ...p, ngnPerUsdRate: val, defaultPriceUsd: nextUsd }));
  };

  const handleSaveSettings = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSettingsFeedback(null);
    setSavingSettings(true);
    try {
      await saveStoreSettings({
        defaultPriceNgn: Number(settingsForm.defaultPriceNgn) || 0,
        defaultPriceUsd: Number(settingsForm.defaultPriceUsd) || 0,
        ngnPerUsdRate: Number(settingsForm.ngnPerUsdRate) || 1322.75,
        globalDiscountPercent: Number(settingsForm.globalDiscountPercent) || 0,
        globalDiscountLabel: settingsForm.globalDiscountLabel,
        announcementText: settingsForm.announcementText,
        announcementActive: settingsForm.announcementActive,
      });
      setSettingsDraft(null);
      await onChanged();
      setSettingsFeedback({
        type: 'success',
        text: 'Store pricing, global sale, and announcement settings saved.',
      });
    } catch (err) {
      setSettingsFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save store settings.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleBulkApplyPrice = async () => {
    if (books.length === 0) return;
    setSettingsFeedback(null);
    setBulkApplying(true);
    try {
      const ngn = Number(settingsForm.defaultPriceNgn) || 0;
      const usd = Number(settingsForm.defaultPriceUsd) || 0;
      await applyPriceToAllBooks(
        books.map((b) => b.id),
        ngn,
        usd
      );
      await onChanged();
      setSettingsFeedback({
        type: 'success',
        text: `Updated base price to ${formatNgn(ngn)} across ${books.length} book${books.length === 1 ? '' : 's'}.`,
      });
    } catch (err) {
      setSettingsFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update book prices.',
      });
    } finally {
      setBulkApplying(false);
    }
  };

  const openCreateDiscount = () => {
    setEditingDiscountId(null);
    setDiscountForm(EMPTY_DISCOUNT);
    setShowDiscountForm(true);
    setDiscountFeedback(null);
  };

  const openEditDiscount = (d: DiscountCode) => {
    setEditingDiscountId(d.id);
    setDiscountForm({
      id: d.id,
      code: d.code,
      title: d.title,
      type: d.type,
      value: String(d.value),
      appliesTo: d.appliesTo,
      active: d.active,
      expiresAt: d.expiresAt || '',
    });
    setShowDiscountForm(true);
    setDiscountFeedback(null);
  };

  const handleSaveDiscount = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDiscountFeedback(null);
    setSavingDiscount(true);
    try {
      await saveDiscountCode(
        {
          id: editingDiscountId || discountForm.id,
          code: normalizePromoCode(discountForm.code),
          title: discountForm.title,
          type: discountForm.type,
          value: Number(discountForm.value) || 10,
          appliesTo: discountForm.appliesTo || 'all',
          active: discountForm.active,
          expiresAt: discountForm.expiresAt,
        },
        Boolean(editingDiscountId)
      );
      await onChanged();
      setDiscountFeedback({
        type: 'success',
        text: editingDiscountId ? 'Discount code updated.' : 'New discount code created.',
      });
      setShowDiscountForm(false);
      setEditingDiscountId(null);
    } catch (err) {
      setDiscountFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save discount code.',
      });
    } finally {
      setSavingDiscount(false);
    }
  };

  const handleToggleDiscount = async (d: DiscountCode) => {
    setDiscountFeedback(null);
    try {
      await saveDiscountCode({ ...d, active: !d.active }, true);
      await onChanged();
    } catch (err) {
      setDiscountFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update code status.',
      });
    }
  };

  const handleDeleteDiscount = async (id: string) => {
    setDiscountFeedback(null);
    try {
      await deleteDiscountCode(id);
      setConfirmDeleteId(null);
      await onChanged();
      setDiscountFeedback({ type: 'success', text: 'Discount code deleted.' });
    } catch (err) {
      setDiscountFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete discount code.',
      });
    }
  };

  return (
    <div className="as-studio-stack">
      {/* 1. Storewide Pricing, Sale & Announcement */}
      <section className="as-studio-panel">
        <div className="as-studio-panel-head">
          <div>
            <span className="as-eyebrow">Global Storefront</span>
            <h2 className="as-studio-panel-title">Pricing, Storewide Sale & Banner</h2>
          </div>
        </div>

        {settingsFeedback && (
          <p
            role={settingsFeedback.type === 'error' ? 'alert' : 'status'}
            className={
              settingsFeedback.type === 'success'
                ? 'as-form-feedback as-form-feedback-success'
                : 'as-form-feedback as-form-feedback-error'
            }
          >
            {settingsFeedback.text}
          </p>
        )}

        <form className="as-studio-form" onSubmit={handleSaveSettings}>
          <div className="as-studio-form-grid">
            <div className="as-form-group">
              <label htmlFor="store-default-ngn" className="as-form-label">
                Default Book Price (NGN ₦)
              </label>
              <input
                id="store-default-ngn"
                type="number"
                min={0}
                max={10000000}
                value={settingsForm.defaultPriceNgn}
                onChange={(e) => handleDefaultNgnChange(e.target.value)}
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="store-rate" className="as-form-label">
                NGN per 1 USD Exchange Rate
              </label>
              <input
                id="store-rate"
                type="number"
                min={1}
                max={100000}
                step="0.01"
                value={settingsForm.ngnPerUsdRate}
                onChange={(e) => handleRateChange(e.target.value)}
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="store-default-usd" className="as-form-label">
                Default Approx. USD ($)
              </label>
              <input
                id="store-default-usd"
                type="number"
                min={0}
                max={10000}
                step="0.01"
                value={settingsForm.defaultPriceUsd}
                onChange={(e) =>
                  updateSettingsForm((p) => ({ ...p, defaultPriceUsd: e.target.value }))
                }
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="store-global-discount" className="as-form-label">
                Storewide Sale Discount (%)
              </label>
              <input
                id="store-global-discount"
                type="number"
                min={0}
                max={95}
                value={settingsForm.globalDiscountPercent}
                onChange={(e) =>
                  updateSettingsForm((p) => ({ ...p, globalDiscountPercent: e.target.value }))
                }
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="store-global-label" className="as-form-label">
                Storewide Sale Label
              </label>
              <input
                id="store-global-label"
                type="text"
                maxLength={80}
                value={settingsForm.globalDiscountLabel}
                onChange={(e) =>
                  updateSettingsForm((p) => ({ ...p, globalDiscountLabel: e.target.value }))
                }
                placeholder="e.g. Launch Week Sale"
                className="as-input"
              />
            </div>
          </div>

          <div className="as-studio-divider" />

          <div className="as-form-group">
            <label htmlFor="store-announcement" className="as-form-label">
              Top Announcement Ribbon Copy (optional)
            </label>
            <input
              id="store-announcement"
              type="text"
              maxLength={220}
              value={settingsForm.announcementText}
              onChange={(e) =>
                updateSettingsForm((p) => ({ ...p, announcementText: e.target.value }))
              }
              placeholder="e.g. Use code BELTAH20 for 20% off Arcane du Beltah this week"
              className="as-input"
            />
          </div>

          <div className="as-studio-checkbox-row">
            <label className="as-studio-check">
              <input
                type="checkbox"
                checked={settingsForm.announcementActive}
                onChange={(e) =>
                  updateSettingsForm((p) => ({ ...p, announcementActive: e.target.checked }))
                }
              />
              <span>Show announcement ribbon at the top of the storefront</span>
            </label>
          </div>

          <div className="as-studio-form-actions">
            <button type="submit" className="as-btn as-btn-gold" disabled={savingSettings}>
              {savingSettings ? 'Saving…' : 'Save Store Settings'}
            </button>
            {books.length > 0 && (
              <button
                type="button"
                className="as-btn as-btn-outline"
                disabled={bulkApplying}
                onClick={handleBulkApplyPrice}
              >
                {bulkApplying
                  ? 'Updating all books…'
                  : `Apply ${formatNgn(Number(settingsForm.defaultPriceNgn) || 0)} to All Books`}
              </button>
            )}
          </div>
        </form>
      </section>

      {/* 2. Promotional Discount Codes */}
      <section className="as-studio-panel">
        <div className="as-studio-panel-head">
          <div>
            <span className="as-eyebrow">Promotions</span>
            <h2 className="as-studio-panel-title">Discount & Promo Codes</h2>
          </div>
          {!showDiscountForm && (
            <button
              type="button"
              className="as-btn as-btn-gold as-btn-sm"
              onClick={openCreateDiscount}
            >
              + New Discount Code
            </button>
          )}
        </div>

        {discountFeedback && (
          <p
            role={discountFeedback.type === 'error' ? 'alert' : 'status'}
            className={
              discountFeedback.type === 'success'
                ? 'as-form-feedback as-form-feedback-success'
                : 'as-form-feedback as-form-feedback-error'
            }
          >
            {discountFeedback.text}
          </p>
        )}

        {showDiscountForm && (
          <form className="as-studio-form" onSubmit={handleSaveDiscount}>
            <div className="as-studio-form-header">
              <h3>{editingDiscountId ? `Edit Code: ${discountForm.code}` : 'Create Discount Code'}</h3>
              <button
                type="button"
                className="as-btn as-btn-outline as-btn-sm"
                onClick={() => {
                  setShowDiscountForm(false);
                  setEditingDiscountId(null);
                }}
              >
                Cancel
              </button>
            </div>

            <div className="as-studio-form-grid">
              <div className="as-form-group">
                <label htmlFor="disc-code" className="as-form-label">Promo Code *</label>
                <input
                  id="disc-code"
                  type="text"
                  required
                  maxLength={32}
                  value={discountForm.code}
                  onChange={(e) =>
                    setDiscountForm((p) => ({
                      ...p,
                      code: normalizePromoCode(e.target.value),
                    }))
                  }
                  placeholder="e.g. BELTAH20"
                  className="as-input"
                />
              </div>

              <div className="as-form-group">
                <label htmlFor="disc-title" className="as-form-label">Campaign Title *</label>
                <input
                  id="disc-title"
                  type="text"
                  required
                  maxLength={120}
                  value={discountForm.title}
                  onChange={(e) => setDiscountForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Reader Club 20% Off"
                  className="as-input"
                />
              </div>

              <div className="as-form-group">
                <label htmlFor="disc-type" className="as-form-label">Discount Type</label>
                <select
                  id="disc-type"
                  value={discountForm.type}
                  onChange={(e) =>
                    setDiscountForm((p) => ({
                      ...p,
                      type: e.target.value as 'percent' | 'fixed_ngn',
                    }))
                  }
                  className="as-input as-select"
                >
                  <option value="percent">Percentage (% off)</option>
                  <option value="fixed_ngn">Fixed Amount (₦ off)</option>
                </select>
              </div>

              <div className="as-form-group">
                <label htmlFor="disc-value" className="as-form-label">
                  {discountForm.type === 'percent' ? 'Percent Off (1–95%)' : 'Amount Off (NGN ₦)'}
                </label>
                <input
                  id="disc-value"
                  type="number"
                  required
                  min={1}
                  max={discountForm.type === 'percent' ? 95 : 1000000}
                  value={discountForm.value}
                  onChange={(e) => setDiscountForm((p) => ({ ...p, value: e.target.value }))}
                  className="as-input"
                />
              </div>

              <div className="as-form-group">
                <label htmlFor="disc-applies" className="as-form-label">Applies To</label>
                <select
                  id="disc-applies"
                  value={discountForm.appliesTo}
                  onChange={(e) => setDiscountForm((p) => ({ ...p, appliesTo: e.target.value }))}
                  className="as-input as-select"
                >
                  <option value="all">All Books</option>
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.volume}: {b.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="as-form-group">
                <label htmlFor="disc-expiry" className="as-form-label">
                  Expiry Date (optional)
                </label>
                <input
                  id="disc-expiry"
                  type="date"
                  value={discountForm.expiresAt}
                  onChange={(e) => setDiscountForm((p) => ({ ...p, expiresAt: e.target.value }))}
                  className="as-input"
                />
              </div>
            </div>

            <div className="as-studio-checkbox-row">
              <label className="as-studio-check">
                <input
                  type="checkbox"
                  checked={discountForm.active}
                  onChange={(e) => setDiscountForm((p) => ({ ...p, active: e.target.checked }))}
                />
                <span>Active (readers can apply this code in the checkout modal)</span>
              </label>
            </div>

            <div className="as-studio-form-actions">
              <button type="submit" className="as-btn as-btn-gold" disabled={savingDiscount}>
                {savingDiscount ? 'Saving…' : editingDiscountId ? 'Save Code' : 'Create Code'}
              </button>
            </div>
          </form>
        )}

        {discounts.length === 0 ? (
          <div className="as-studio-empty">
            <p>No promo codes yet. Create your first code to offer percentage or fixed-Naira discounts to readers.</p>
          </div>
        ) : (
          <div className="as-studio-list">
            {discounts.map((d) => (
              <article key={d.id} className="as-studio-item-row">
                <div className="as-studio-code-badge">{d.code}</div>
                <div className="as-studio-item-main">
                  <div className="as-studio-item-meta">
                    <span className={d.active ? 'as-studio-tag as-studio-tag-gold' : 'as-studio-tag as-studio-tag-muted'}>
                      {d.active ? 'Active' : 'Paused'}
                    </span>
                    <span className="as-sep" aria-hidden="true">·</span>
                    <span>
                      {d.type === 'percent' ? `${d.value}% off` : `${formatNgn(d.value)} off`}
                    </span>
                    <span className="as-sep" aria-hidden="true">·</span>
                    <span>{d.appliesTo === 'all' ? 'All books' : `Book: ${d.appliesTo}`}</span>
                    {d.expiresAt && (
                      <>
                        <span className="as-sep" aria-hidden="true">·</span>
                        <span>Expires {d.expiresAt}</span>
                      </>
                    )}
                  </div>
                  <h3 className="as-studio-item-title">{d.title}</h3>
                </div>

                <div className="as-studio-item-actions">
                  <button
                    type="button"
                    className="as-btn as-btn-outline as-btn-sm"
                    onClick={() => handleToggleDiscount(d)}
                  >
                    {d.active ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    className="as-btn as-btn-outline as-btn-sm"
                    onClick={() => openEditDiscount(d)}
                  >
                    Edit
                  </button>
                  {confirmDeleteId === d.id ? (
                    <>
                      <button
                        type="button"
                        className="as-btn as-btn-danger as-btn-sm"
                        onClick={() => handleDeleteDiscount(d.id)}
                      >
                        Confirm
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
                      onClick={() => setConfirmDeleteId(d.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
