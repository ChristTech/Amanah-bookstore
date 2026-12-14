'use client';

import React, { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { BRAND_ASSETS } from '@/data/catalogue';
import { submitReaderInquiry } from '@/lib/studioRepository';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

export default function ContactSection() {
  const { theme } = useTheme();
  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      await submitReaderInquiry({ name, email, message });
      setName('');
      setEmail('');
      setMessage('');
      setFeedback({
        type: 'success',
        text: 'Thank you. Your message has been received by Amanah Saais.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error && !err.message.startsWith('{')
            ? err.message
            : 'Unable to send your message right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="as-section as-contact-section">
      <div className="as-container">
        {/* Two-Page Open Book Spread for Correspondence */}
        <div className="as-spread-sheet">
          {/* Left Page (Verso) */}
          <div className="as-spread-page as-spread-verso">
            <div className="as-page-folio-head">
              <span>IV</span>
              <span className="as-folio-rule" />
              <span>Amanah Saais</span>
            </div>

            <div className="as-contact-verso-body">
              <img
                src={iconSrc}
                alt=""
                className="as-verso-nib"
                width={22}
                height={44}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
              <blockquote className="as-contact-epigraph">
                <p>For readers, press, and project inquiries.</p>
                <cite>Contact Amanah Saais</cite>
              </blockquote>
              <a
                href={`mailto:${BRAND_ASSETS.email}`}
                className="as-contact-direct-email"
              >
                {BRAND_ASSETS.email}
              </a>
            </div>

            <div className="as-page-folio-foot" aria-hidden="true">
              <BrandOrnament variant="folio" />
            </div>
          </div>

          {/* Center Spine Crease */}
          <div className="as-spread-spine" aria-hidden="true" />

          {/* Right Page (Recto) */}
          <div className="as-spread-page as-spread-recto">
            <div className="as-page-folio-head">
              <span>Contact</span>
              <span className="as-folio-rule" />
              <span>V</span>
            </div>

            <form className="as-contact-form" onSubmit={handleSubmit} noValidate>
              <div className="as-form-group">
                <label htmlFor="name" className="as-form-label">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="as-input as-book-lined-input"
                />
              </div>

              <div className="as-form-group">
                <label htmlFor="email" className="as-form-label">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  maxLength={200}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="as-input as-book-lined-input"
                />
              </div>

              <div className="as-form-group">
                <label htmlFor="message" className="as-form-label">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Your message"
                  rows={6}
                  className="as-input as-textarea as-book-lined-input"
                />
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

              <button type="submit" className="as-btn as-btn-gold" disabled={submitting}>
                <span>{submitting ? 'Sending…' : 'Submit'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
