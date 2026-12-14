'use client';

import React, { useState } from 'react';
import type { AdminInvite } from '@/data/catalogue';
import { PRIMARY_ADMIN_EMAIL } from '@/lib/firebase';
import {
  addAdminInvite,
  normalizeAdminEmail,
  removeAdminInvite,
} from '@/lib/studioRepository';

interface AdminsManagerProps {
  invites: AdminInvite[];
  currentUserUid: string;
  currentUserEmail: string;
  onChanged: () => Promise<void>;
}

export default function AdminsManager({
  invites,
  currentUserUid,
  currentUserEmail,
  onChanged,
}: AdminsManagerProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Author' | 'Editor' | 'Admin'>('Author');
  const [saving, setSaving] = useState(false);
  const [confirmRevokeEmail, setConfirmRevokeEmail] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const normalizedPrimary = normalizeAdminEmail(PRIMARY_ADMIN_EMAIL);
  const normalizedCurrent = normalizeAdminEmail(currentUserEmail);

  const handleInvite = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    const normalizedInput = normalizeAdminEmail(email);

    if (normalizedInput === normalizedPrimary) {
      setFeedback({
        type: 'error',
        text: 'This email already has permanent Primary Owner access.',
      });
      return;
    }

    setSaving(true);
    try {
      const savedEmail = await addAdminInvite({
        email: normalizedInput,
        name,
        role,
        addedByUid: currentUserUid,
      });
      setEmail('');
      setName('');
      setRole('Author');
      await onChanged();
      setFeedback({
        type: 'success',
        text: `Studio access granted to ${savedEmail}. They can now sign in with Google at /admin.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to grant studio access.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRevoke = async (targetEmail: string) => {
    setFeedback(null);
    try {
      await removeAdminInvite(targetEmail);
      setConfirmRevokeEmail(null);
      await onChanged();
      setFeedback({
        type: 'success',
        text: `Studio access revoked for ${targetEmail}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to revoke studio access.',
      });
    }
  };

  return (
    <div className="as-studio-panel">
      <div className="as-studio-panel-head">
        <div>
          <span className="as-eyebrow">Team &amp; Permissions</span>
          <h2 className="as-studio-panel-title">Author Studio Access</h2>
        </div>
      </div>

      <p className="as-studio-team-hint">
        Add your client&apos;s Google email address below so they can sign in at{' '}
        <strong>/admin</strong> with Google to upload books, publish podcast episodes, write blog
        posts, adjust prices, and manage discounts.
      </p>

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

      {/* Invite Form */}
      <form className="as-studio-form" onSubmit={handleInvite}>
        <div className="as-studio-form-header">
          <h3>Grant Access by Google Email</h3>
        </div>

        <div className="as-studio-form-grid as-studio-team-grid">
          <div className="as-form-group">
            <label htmlFor="admin-invite-email" className="as-form-label">
              Google Email Address *
            </label>
            <input
              id="admin-invite-email"
              type="email"
              required
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="amanah@gmail.com"
              className="as-input"
            />
          </div>

          <div className="as-form-group">
            <label htmlFor="admin-invite-name" className="as-form-label">
              Display Name
            </label>
            <input
              id="admin-invite-name"
              type="text"
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amanah Saais"
              className="as-input"
            />
          </div>

          <div className="as-form-group">
            <label htmlFor="admin-invite-role" className="as-form-label">
              Studio Role
            </label>
            <select
              id="admin-invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value as 'Author' | 'Editor' | 'Admin')}
              className="as-input as-select"
            >
              <option value="Author">Author</option>
              <option value="Editor">Editor</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>

        <div className="as-studio-form-actions">
          <button type="submit" className="as-btn as-btn-gold" disabled={saving}>
            {saving ? 'Adding…' : '+ Grant Studio Access'}
          </button>
        </div>
      </form>

      {/* Authorized Accounts List */}
      <div className="as-studio-list">
        {/* Protected Primary Owner Row */}
        <article className="as-studio-item-row as-studio-owner-row">
          <div className="as-studio-item-main">
            <div className="as-studio-item-meta">
              <span className="as-studio-tag as-studio-tag-gold">Primary Owner</span>
              {normalizedCurrent === normalizedPrimary && (
                <span className="as-studio-tag">You</span>
              )}
            </div>
            <h3 className="as-studio-item-title">{normalizedPrimary}</h3>
            <p className="as-studio-item-desc">
              Protected root studio administrator. Cannot be removed from the studio UI.
            </p>
          </div>
        </article>

        {invites.length === 0 ? (
          <div className="as-studio-empty">
            <p>
              No additional team members invited yet. Add your client&apos;s Google email above to
              give them Author Studio access.
            </p>
          </div>
        ) : (
          invites.map((invite) => {
            const normalizedInvite = normalizeAdminEmail(invite.email);
            const isSelf = normalizedInvite === normalizedCurrent;
            return (
              <article key={invite.email} className="as-studio-item-row">
                <div className="as-studio-item-main">
                  <div className="as-studio-item-meta">
                    <span className="as-studio-tag as-studio-tag-gold">{invite.role}</span>
                    {isSelf && <span className="as-studio-tag">You</span>}
                    {invite.createdAtMs && (
                      <>
                        <span className="as-sep" aria-hidden="true">·</span>
                        <span>
                          Added {new Date(invite.createdAtMs).toLocaleDateString()}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="as-studio-item-title">
                    {invite.name ? `${invite.name} — ${invite.email}` : invite.email}
                  </h3>
                  <p className="as-studio-item-desc">
                    Can sign in with Google at /admin to manage books, podcasts, blog posts,
                    pricing, and reader inquiries.
                  </p>
                </div>

                <div className="as-studio-item-actions">
                  {isSelf ? (
                    <span className="as-studio-tag as-studio-tag-muted">Current session</span>
                  ) : confirmRevokeEmail === invite.email ? (
                    <>
                      <button
                        type="button"
                        className="as-btn as-btn-danger as-btn-sm"
                        onClick={() => handleRevoke(invite.email)}
                      >
                        Confirm Revoke
                      </button>
                      <button
                        type="button"
                        className="as-btn as-btn-outline as-btn-sm"
                        onClick={() => setConfirmRevokeEmail(null)}
                      >
                        Keep
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="as-btn as-btn-outline as-btn-sm"
                      onClick={() => setConfirmRevokeEmail(invite.email)}
                    >
                      Revoke Access
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
