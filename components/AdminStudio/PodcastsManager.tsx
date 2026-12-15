'use client';

import React, { useRef, useState } from 'react';
import type { PodcastEpisode } from '@/data/catalogue';
import { sanitizeMediaUrl, slugifyId } from '@/lib/pricing';
import { countScriptWords } from '@/lib/podcastScript';
import { deletePodcastEpisode, savePodcastEpisode } from '@/lib/studioRepository';

interface PodcastsManagerProps {
  podcasts: PodcastEpisode[];
  onChanged: () => Promise<void>;
}

const ARTWORK_PRESETS = [
  { label: 'Island Wide', url: '/island-nights-movie-part-one-wide-fast.webp' },
  { label: 'Book One Mockup', url: '/island-nights-book-one-mockup-fast.webp' },
  { label: 'Book Two Mockup', url: '/island-nights-book-two-mockup-fast.webp' },
  { label: 'Author Portrait', url: '/amanah-saais-author-fast.webp' },
];

interface EpisodeFormState {
  id: string;
  label: string;
  title: string;
  summary: string;
  status: 'Published' | 'Coming soon' | 'In planning';
  image: string;
  audioUrl: string;
  duration: string;
  script: string;
  published: boolean;
  sortOrder: string;
}

function emptyEpisodeForm(nextIndex: number): EpisodeFormState {
  const num = String(nextIndex + 1).padStart(2, '0');
  return {
    id: `ep-${num}`,
    label: `Episode ${num}`,
    title: '',
    summary: '',
    status: 'Published',
    image: '/optimized/island-nights-part-one-wide.webp',
    audioUrl: '',
    duration: '',
    script: '',
    published: true,
    sortOrder: String(nextIndex),
  };
}

function episodeToForm(ep: PodcastEpisode): EpisodeFormState {
  return {
    id: ep.id,
    label: ep.label,
    title: ep.title,
    summary: ep.summary,
    status:
      ep.status === 'Published' || ep.status === 'In planning'
        ? ep.status
        : 'Coming soon',
    image: ep.image || '/optimized/island-nights-part-one-wide.webp',
    audioUrl: ep.audioUrl || '',
    duration: ep.duration || '',
    script: ep.script || '',
    published: ep.published !== false,
    sortOrder: String(ep.sortOrder ?? 0),
  };
}

export default function PodcastsManager({
  podcasts,
  onChanged,
}: PodcastsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<EpisodeFormState>(() => emptyEpisodeForm(podcasts.length));
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [scriptFileNotice, setScriptFileNotice] = useState<string | null>(null);
  const scriptFileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const openCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setForm(emptyEpisodeForm(podcasts.length));
    setScriptFileNotice(null);
    setFeedback(null);
  };

  const openEdit = (ep: PodcastEpisode) => {
    setIsCreating(false);
    setEditingId(ep.id);
    setForm(episodeToForm(ep));
    setScriptFileNotice(null);
    setFeedback(null);
  };

  const closeEditor = () => {
    setIsCreating(false);
    setEditingId(null);
    setScriptFileNotice(null);
  };

  const handleScriptFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > 200 * 1024) {
      setScriptFileNotice('Script file is too large (max 200 KB).');
      return;
    }

    try {
      const text = await file.text();
      const trimmed = text.trim().slice(0, 40000);
      if (!trimmed) {
        setScriptFileNotice('The selected file appears to be empty.');
        return;
      }
      setForm((prev) => ({ ...prev, script: trimmed }));
      const words = countScriptWords(trimmed);
      setScriptFileNotice(`Loaded "${file.name}" (${words.toLocaleString()} words).`);
    } catch {
      setScriptFileNotice('Could not read the selected script file. Please use a .txt, .md, .srt, or .vtt file.');
    }
  };

  const handleSave = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const targetId = editingId || slugifyId(form.id || form.title, 128);
      await savePodcastEpisode(
        {
          id: targetId,
          label: form.label,
          title: form.title,
          summary: form.summary,
          status: form.status,
          image: form.image,
          audioUrl: form.audioUrl,
          duration: form.duration,
          script: form.script,
          published: form.published,
          sortOrder: Number(form.sortOrder) || 0,
        },
        Boolean(editingId)
      );
      await onChanged();
      setFeedback({
        type: 'success',
        text: editingId ? 'Episode updated on the Podcast page.' : 'New podcast episode saved.',
      });
      closeEditor();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save episode.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (episodeId: string) => {
    setFeedback(null);
    try {
      await deletePodcastEpisode(episodeId);
      setConfirmDeleteId(null);
      await onChanged();
      setFeedback({ type: 'success', text: 'Episode deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete episode.',
      });
    }
  };

  const showEditor = isCreating || Boolean(editingId);
  const safePreviewImage =
    sanitizeMediaUrl(form.image) || '/island-nights-movie-part-one-wide-fast.webp';

  return (
    <div className="as-studio-panel">
      <div className="as-studio-panel-head">
        <div>
          <span className="as-eyebrow">Audio Anthology</span>
          <h2 className="as-studio-panel-title">Podcast Episodes</h2>
        </div>
        {!showEditor && (
          <button type="button" className="as-btn as-btn-gold as-btn-sm" onClick={openCreate}>
            + Add Episode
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
            <h3>{editingId ? `Editing: ${form.title || editingId}` : 'Add Podcast Episode'}</h3>
            <button type="button" className="as-btn as-btn-outline as-btn-sm" onClick={closeEditor}>
              Cancel
            </button>
          </div>

          <div className="as-studio-form-grid">
            <div className="as-form-group">
              <label htmlFor="ep-label" className="as-form-label">Episode Label *</label>
              <input
                id="ep-label"
                type="text"
                required
                maxLength={40}
                value={form.label}
                onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                placeholder="Episode 01"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="ep-title" className="as-form-label">Episode Title *</label>
              <input
                id="ep-title"
                type="text"
                required
                maxLength={160}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Behind the Stories"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="ep-status" className="as-form-label">Release Status</label>
              <select
                id="ep-status"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    status: e.target.value as 'Published' | 'Coming soon' | 'In planning',
                  }))
                }
                className="as-input as-select"
              >
                <option value="Published">Published</option>
                <option value="Coming soon">Coming soon</option>
                <option value="In planning">In planning</option>
              </select>
            </div>

            <div className="as-form-group">
              <label htmlFor="ep-duration" className="as-form-label">Duration</label>
              <input
                id="ep-duration"
                type="text"
                maxLength={30}
                value={form.duration}
                onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                placeholder="e.g. 16:40"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="ep-audio" className="as-form-label">
                Audio Stream URL (.mp3/.m4a) or Spotify / Substack Link
              </label>
              <input
                id="ep-audio"
                type="url"
                maxLength={1000}
                value={form.audioUrl}
                onChange={(e) => setForm((p) => ({ ...p, audioUrl: e.target.value }))}
                placeholder="https://.../episode-01.mp3"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="ep-sort" className="as-form-label">Display Order</label>
              <input
                id="ep-sort"
                type="number"
                min={0}
                max={9999}
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                className="as-input"
              />
            </div>
          </div>

          <div className="as-studio-cover-row">
            <img
              src={safePreviewImage}
              alt="Episode artwork preview"
              className="as-studio-cover-preview as-studio-ep-preview"
              referrerPolicy="no-referrer"
            />
            <div className="as-studio-cover-fields">
              <div className="as-form-group">
                <label htmlFor="ep-image" className="as-form-label">Episode Artwork URL *</label>
                <input
                  id="ep-image"
                  type="text"
                  required
                  maxLength={500}
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="/island-nights-movie-part-one-wide-fast.webp"
                  className="as-input"
                />
              </div>
              <div className="as-studio-presets">
                <span>Quick art:</span>
                {ARTWORK_PRESETS.map((preset) => (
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

          <div className="as-form-group">
            <label htmlFor="ep-summary" className="as-form-label">Episode Summary / Show Notes *</label>
            <textarea
              id="ep-summary"
              required
              rows={3}
              maxLength={2000}
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Write the episode summary..."
              className="as-input as-textarea"
            />
          </div>

          <div className="as-form-group">
            <div className="as-studio-script-header">
              <label htmlFor="ep-script" className="as-form-label">
                Episode Script / Transcript (Optional — auto-scrolls during playback)
              </label>
              <div className="as-studio-script-actions">
                <input
                  ref={scriptFileInputRef}
                  type="file"
                  accept=".txt,.md,.srt,.vtt,text/plain"
                  className="as-sr-only"
                  onChange={handleScriptFileUpload}
                  aria-label="Upload podcast script file"
                />
                <button
                  type="button"
                  className="as-btn as-btn-outline as-btn-sm"
                  onClick={() => scriptFileInputRef.current?.click()}
                >
                  Upload Script (.txt / .srt / .vtt)
                </button>
                {form.script.trim().length > 0 && (
                  <button
                    type="button"
                    className="as-btn as-btn-outline as-btn-sm"
                    onClick={() => {
                      setForm((p) => ({ ...p, script: '' }));
                      setScriptFileNotice('Script cleared.');
                    }}
                  >
                    Clear Script
                  </button>
                )}
              </div>
            </div>

            <textarea
              id="ep-script"
              rows={8}
              maxLength={40000}
              value={form.script}
              onChange={(e) => setForm((p) => ({ ...p, script: e.target.value }))}
              placeholder={'Paste or upload a script. Add optional timestamps like:\n[00:00] Welcome back to this episode...\n[00:35] Today we are talking about...\nOr paste plain paragraphs (auto-scrolls smoothly across the full audio duration).'}
              className="as-input as-textarea"
            />

            <div className="as-studio-script-meta">
              <span>
                {countScriptWords(form.script) > 0
                  ? `${countScriptWords(form.script).toLocaleString()} words · ${form.script.length.toLocaleString()} / 40,000 chars`
                  : 'No script uploaded yet'}
              </span>
              {scriptFileNotice && (
                <output className="as-studio-script-notice">{scriptFileNotice}</output>
              )}
            </div>
          </div>

          <div className="as-studio-checkbox-row">
            <label className="as-studio-check">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
              />
              <span>Visible on Podcast page</span>
            </label>
          </div>

          <div className="as-studio-form-actions">
            <button type="submit" className="as-btn as-btn-gold" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save Episode' : 'Create Episode'}
            </button>
            <button type="button" className="as-btn as-btn-outline" onClick={closeEditor}>
              Cancel
            </button>
          </div>
        </form>
      ) : podcasts.length === 0 ? (
        <div className="as-studio-empty">
          <p>No podcast episodes in Firestore yet. Import your default episodes above or add a new episode.</p>
        </div>
      ) : (
        <div className="as-studio-list">
          {podcasts.map((ep) => (
            <article key={ep.id} className="as-studio-item-row">
              <img
                src={ep.image}
                alt={ep.title}
                className="as-studio-item-thumb as-studio-ep-thumb"
                referrerPolicy="no-referrer"
              />
              <div className="as-studio-item-main">
                <div className="as-studio-item-meta">
                  <span>{ep.label}</span>
                  <span className="as-sep" aria-hidden="true">·</span>
                  <span className="as-studio-tag">{ep.status}</span>
                  {ep.duration && (
                    <>
                      <span className="as-sep" aria-hidden="true">·</span>
                      <span>{ep.duration}</span>
                    </>
                  )}
                  {ep.audioUrl && (
                    <span className="as-studio-tag as-studio-tag-gold">Audio linked</span>
                  )}
                  {ep.script && ep.script.trim().length > 0 && (
                    <span className="as-studio-tag">Script attached</span>
                  )}
                  {ep.published === false && (
                    <span className="as-studio-tag as-studio-tag-muted">Hidden</span>
                  )}
                </div>
                <h3 className="as-studio-item-title">{ep.title}</h3>
                <p className="as-studio-item-desc">{ep.summary}</p>
              </div>
              <div className="as-studio-item-actions">
                <button
                  type="button"
                  className="as-btn as-btn-outline as-btn-sm"
                  onClick={() => openEdit(ep)}
                >
                  Edit
                </button>
                {confirmDeleteId === ep.id ? (
                  <>
                    <button
                      type="button"
                      className="as-btn as-btn-danger as-btn-sm"
                      onClick={() => handleDelete(ep.id)}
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
                    onClick={() => setConfirmDeleteId(ep.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
