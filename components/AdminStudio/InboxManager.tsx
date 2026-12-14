'use client';

import React, { useState } from 'react';
import type { ReaderInquiry } from '@/data/catalogue';
import { deleteInquiry, updateInquiryStatus } from '@/lib/studioRepository';

interface InboxManagerProps {
  inquiries: ReaderInquiry[];
  onChanged: () => Promise<void>;
}

export default function InboxManager({ inquiries, onChanged }: InboxManagerProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorText, setErrorText] = useState('');

  const handleStatus = async (id: string, status: 'new' | 'read' | 'replied') => {
    setBusyId(id);
    setErrorText('');
    try {
      await updateInquiryStatus(id, status);
      await onChanged();
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Unable to update message status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setErrorText('');
    try {
      await deleteInquiry(id);
      setConfirmDeleteId(null);
      await onChanged();
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Unable to delete inquiry.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="as-studio-panel">
      <div className="as-studio-panel-head">
        <div>
          <span className="as-eyebrow">Correspondence</span>
          <h2 className="as-studio-panel-title">Reader & Press Inbox</h2>
        </div>
      </div>

      {errorText && (
        <p className="as-form-feedback as-form-feedback-error" role="alert">
          {errorText}
        </p>
      )}

      {inquiries.length === 0 ? (
        <div className="as-studio-empty">
          <p>No reader inquiries yet. Messages submitted through the Contact page will appear here.</p>
        </div>
      ) : (
        <div className="as-studio-list">
          {inquiries.map((inq) => (
            <article key={inq.id} className="as-studio-inquiry-card">
              <div className="as-studio-inquiry-top">
                <div>
                  <div className="as-studio-item-meta">
                    <span
                      className={
                        inq.status === 'new'
                          ? 'as-studio-tag as-studio-tag-gold'
                          : 'as-studio-tag as-studio-tag-muted'
                      }
                    >
                      {inq.status}
                    </span>
                    <span className="as-sep" aria-hidden="true">·</span>
                    <span>
                      {inq.createdAtMs
                        ? new Date(inq.createdAtMs).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'Recent'}
                    </span>
                  </div>
                  <h3 className="as-studio-item-title">{inq.name}</h3>
                  <a href={`mailto:${inq.email}`} className="as-studio-inquiry-email">
                    {inq.email}
                  </a>
                </div>

                <div className="as-studio-item-actions">
                  {inq.status !== 'read' && (
                    <button
                      type="button"
                      className="as-btn as-btn-outline as-btn-sm"
                      disabled={busyId === inq.id}
                      onClick={() => handleStatus(inq.id, 'read')}
                    >
                      Mark Read
                    </button>
                  )}
                  {inq.status !== 'replied' && (
                    <button
                      type="button"
                      className="as-btn as-btn-outline as-btn-sm"
                      disabled={busyId === inq.id}
                      onClick={() => handleStatus(inq.id, 'replied')}
                    >
                      Replied
                    </button>
                  )}
                  {confirmDeleteId === inq.id ? (
                    <>
                      <button
                        type="button"
                        className="as-btn as-btn-danger as-btn-sm"
                        disabled={busyId === inq.id}
                        onClick={() => handleDelete(inq.id)}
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
                      onClick={() => setConfirmDeleteId(inq.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              <p className="as-studio-inquiry-msg">{inq.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
