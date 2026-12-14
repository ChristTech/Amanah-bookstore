'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { BlogPost } from '@/data/catalogue';
import { sanitizeMediaUrl, slugifyId } from '@/lib/pricing';
import { deleteBlogPost, saveBlogPost } from '@/lib/studioRepository';

interface BlogManagerProps {
  posts: BlogPost[];
  onChanged: () => Promise<void>;
}

const ARTWORK_PRESETS = [
  { label: 'Island Wide', url: '/optimized/island-nights-part-one-wide.webp' },
  { label: 'Author Portrait', url: '/optimized/amanah-saais-author.webp' },
  { label: 'Book One Mockup', url: '/optimized/book-one-mockup.webp' },
  { label: 'Book Two Mockup', url: '/optimized/book-two-mockup.webp' },
];

const CATEGORY_SUGGESTIONS = [
  'Reflections',
  'Behind the Books',
  'Faith & Craft',
  'Poetry',
  'Announcements',
];

interface BlogFormState {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  externalUrl: string;
  excerpt: string;
  content: string;
  published: boolean;
  sortOrder: string;
}

function defaultMonthLabel(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return 'Weekly Note';
  }
}

function emptyBlogForm(nextIndex: number): BlogFormState {
  return {
    id: '',
    title: '',
    category: 'Reflections',
    date: defaultMonthLabel(),
    readTime: '3 min read',
    image: '/optimized/island-nights-part-one-wide.webp',
    externalUrl: '',
    excerpt: '',
    content: '',
    published: true,
    sortOrder: String(nextIndex),
  };
}

function postToForm(post: BlogPost): BlogFormState {
  return {
    id: post.id,
    title: post.title,
    category: post.category || 'Reflections',
    date: post.date || '',
    readTime: post.readTime || '',
    image: post.image || '/optimized/island-nights-part-one-wide.webp',
    externalUrl: post.externalUrl || '',
    excerpt: post.excerpt || '',
    content: post.content || '',
    published: post.published !== false,
    sortOrder: String(post.sortOrder ?? 0),
  };
}

export default function BlogManager({ posts, onChanged }: BlogManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<BlogFormState>(() => emptyBlogForm(posts.length));
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const openCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setForm(emptyBlogForm(0));
    setFeedback(null);
  };

  const openEdit = (post: BlogPost) => {
    setIsCreating(false);
    setEditingId(post.id);
    setForm(postToForm(post));
    setFeedback(null);
  };

  const closeEditor = () => {
    setIsCreating(false);
    setEditingId(null);
  };

  const handleSave = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const targetId = editingId || slugifyId(form.id || form.title, 128);
      await saveBlogPost(
        {
          id: targetId,
          title: form.title,
          category: form.category,
          date: form.date,
          readTime: form.readTime,
          image: form.image,
          externalUrl: form.externalUrl,
          excerpt: form.excerpt,
          content: form.content,
          published: form.published,
          sortOrder: Number(form.sortOrder) || 0,
        },
        Boolean(editingId)
      );
      await onChanged();
      setFeedback({
        type: 'success',
        text: editingId
          ? 'Blog post updated on the Blog page and homepage.'
          : 'New blog post published to the site.',
      });
      closeEditor();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save blog post.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (postId: string) => {
    setFeedback(null);
    try {
      await deleteBlogPost(postId);
      setConfirmDeleteId(null);
      await onChanged();
      setFeedback({ type: 'success', text: 'Blog post deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete blog post.',
      });
    }
  };

  const showEditor = isCreating || Boolean(editingId);
  const safePreviewImage =
    sanitizeMediaUrl(form.image) || '/optimized/island-nights-part-one-wide.webp';

  return (
    <div className="as-studio-panel">
      <div className="as-studio-panel-head">
        <div>
          <span className="as-eyebrow">My Weekly Thoughts</span>
          <h2 className="as-studio-panel-title">Blog & Journal Posts</h2>
        </div>
        {!showEditor && (
          <button type="button" className="as-btn as-btn-gold as-btn-sm" onClick={openCreate}>
            + Write Post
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
            <h3>{editingId ? `Editing: ${form.title || editingId}` : 'Write New Blog Post'}</h3>
            <button type="button" className="as-btn as-btn-outline as-btn-sm" onClick={closeEditor}>
              Cancel
            </button>
          </div>

          <div className="as-studio-form-grid">
            <div className="as-form-group">
              <label htmlFor="blog-title" className="as-form-label">Post Title *</label>
              <input
                id="blog-title"
                type="text"
                required
                maxLength={160}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Notes from a Quiet Morning"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="blog-category" className="as-form-label">Category *</label>
              <input
                id="blog-category"
                type="text"
                required
                maxLength={40}
                list="blog-category-suggestions"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="Reflections"
                className="as-input"
              />
              <datalist id="blog-category-suggestions">
                {CATEGORY_SUGGESTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </datalist>
            </div>

            <div className="as-form-group">
              <label htmlFor="blog-date" className="as-form-label">Date Label</label>
              <input
                id="blog-date"
                type="text"
                maxLength={40}
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                placeholder="May 2025"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="blog-readtime" className="as-form-label">Read Time</label>
              <input
                id="blog-readtime"
                type="text"
                maxLength={30}
                value={form.readTime}
                onChange={(e) => setForm((p) => ({ ...p, readTime: e.target.value }))}
                placeholder="3 min read"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="blog-external" className="as-form-label">
                Optional External Link (e.g. Substack URL)
              </label>
              <input
                id="blog-external"
                type="url"
                maxLength={1000}
                value={form.externalUrl}
                onChange={(e) => setForm((p) => ({ ...p, externalUrl: e.target.value }))}
                placeholder="Leave blank to read on this site"
                className="as-input"
              />
            </div>

            <div className="as-form-group">
              <label htmlFor="blog-sort" className="as-form-label">
                Display Order (0 shows first)
              </label>
              <input
                id="blog-sort"
                type="number"
                min={0}
                max={9999}
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                className="as-input"
              />
            </div>
          </div>

          {!editingId && (
            <div className="as-form-group">
              <label htmlFor="blog-slug" className="as-form-label">
                Custom URL Slug (optional — auto-generated from title)
              </label>
              <input
                id="blog-slug"
                type="text"
                maxLength={128}
                value={form.id}
                onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
                placeholder="notes-from-a-quiet-morning"
                className="as-input"
              />
            </div>
          )}

          <div className="as-studio-cover-row">
            <img
              src={safePreviewImage}
              alt="Blog post cover preview"
              className="as-studio-cover-preview as-studio-ep-preview"
              referrerPolicy="no-referrer"
            />
            <div className="as-studio-cover-fields">
              <div className="as-form-group">
                <label htmlFor="blog-image" className="as-form-label">Cover Artwork URL *</label>
                <input
                  id="blog-image"
                  type="text"
                  required
                  maxLength={500}
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="/optimized/island-nights-part-one-wide.webp"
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
            <label htmlFor="blog-excerpt" className="as-form-label">
              Short Summary (shown on homepage & blog cards) *
            </label>
            <textarea
              id="blog-excerpt"
              required
              rows={2}
              maxLength={500}
              value={form.excerpt}
              onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
              placeholder="A brief 1–2 sentence preview of this post..."
              className="as-input as-textarea"
            />
          </div>

          <div className="as-form-group">
            <label htmlFor="blog-content" className="as-form-label">
              Full Article Body (separate paragraphs with a blank line) *
            </label>
            <textarea
              id="blog-content"
              required
              rows={9}
              maxLength={15000}
              value={form.content}
              onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
              placeholder="Write your essay, reflection, or poem here..."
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
              <span>Published (visible on Blog &amp; Homepage)</span>
            </label>
          </div>

          <div className="as-studio-form-actions">
            <button type="submit" className="as-btn as-btn-gold" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Publish Post'}
            </button>
            <button type="button" className="as-btn as-btn-outline" onClick={closeEditor}>
              Cancel
            </button>
          </div>
        </form>
      ) : posts.length === 0 ? (
        <div className="as-studio-empty">
          <p>No blog posts in Firestore yet. Import your default posts above or write your first post.</p>
        </div>
      ) : (
        <div className="as-studio-list">
          {posts.map((post) => (
            <article key={post.id} className="as-studio-item-row">
              <img
                src={post.image}
                alt={post.title}
                className="as-studio-item-thumb as-studio-ep-thumb"
                referrerPolicy="no-referrer"
              />
              <div className="as-studio-item-main">
                <div className="as-studio-item-meta">
                  <span className="as-studio-tag">{post.category}</span>
                  {post.date && (
                    <>
                      <span className="as-sep" aria-hidden="true">·</span>
                      <span>{post.date}</span>
                    </>
                  )}
                  {post.readTime && (
                    <>
                      <span className="as-sep" aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </>
                  )}
                  {post.externalUrl && (
                    <span className="as-studio-tag as-studio-tag-gold">External link</span>
                  )}
                  {post.published === false && (
                    <span className="as-studio-tag as-studio-tag-muted">Draft / Hidden</span>
                  )}
                </div>
                <h3 className="as-studio-item-title">{post.title}</h3>
                <p className="as-studio-item-desc">{post.excerpt}</p>
              </div>
              <div className="as-studio-item-actions">
                {post.published !== false && (
                  <Link
                    href={post.externalUrl || `/blog/${post.id}`}
                    target={post.externalUrl ? '_blank' : undefined}
                    rel={post.externalUrl ? 'noreferrer' : undefined}
                    className="as-btn as-btn-outline as-btn-sm"
                  >
                    View
                  </Link>
                )}
                <button
                  type="button"
                  className="as-btn as-btn-outline as-btn-sm"
                  onClick={() => openEdit(post)}
                >
                  Edit
                </button>
                {confirmDeleteId === post.id ? (
                  <>
                    <button
                      type="button"
                      className="as-btn as-btn-danger as-btn-sm"
                      onClick={() => handleDelete(post.id)}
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
                    onClick={() => setConfirmDeleteId(post.id)}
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
