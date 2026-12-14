'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { BRAND_ASSETS } from '@/data/catalogue';

export default function Footer() {
  const { theme } = useTheme();
  const logoSrc = theme === 'dark' ? BRAND_ASSETS.logoDarkBg : BRAND_ASSETS.logoLightBg;
  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;

  return (
    <footer className="as-footer">
      {/* Book Colophon Marquee Ribbon with Original Phrases */}
      <Link href="/#contact" className="as-footer-marquee" aria-label="Let’s talk books — Enter Arcane du Beltah">
        <div className="as-marquee-track">
          <div className="as-marquee-group">
            <span>Let’s talk books <i aria-hidden="true">↗</i></span>
            <span className="as-marquee-ornament" aria-hidden="true">✦</span>
            <span>Enter Arcane du Beltah <i aria-hidden="true">↗</i></span>
            <span className="as-marquee-ornament" aria-hidden="true">✦</span>
            <span>Let’s talk books <i aria-hidden="true">↗</i></span>
            <span className="as-marquee-ornament" aria-hidden="true">✦</span>
            <span>Enter Arcane du Beltah <i aria-hidden="true">↗</i></span>
            <span className="as-marquee-ornament" aria-hidden="true">✦</span>
          </div>
          <div className="as-marquee-group" aria-hidden="true">
            <span>Let’s talk books <i>↗</i></span>
            <span className="as-marquee-ornament">✦</span>
            <span>Enter Arcane du Beltah <i>↗</i></span>
            <span className="as-marquee-ornament">✦</span>
            <span>Let’s talk books <i>↗</i></span>
            <span className="as-marquee-ornament">✦</span>
            <span>Enter Arcane du Beltah <i>↗</i></span>
            <span className="as-marquee-ornament">✦</span>
          </div>
        </div>
      </Link>

      <div className="as-container">
        <div className="as-footer-top">
          <div className="as-footer-emblem-row">
            <span className="as-footer-wing" aria-hidden="true" />
            <img
              src={iconSrc}
              alt=""
              className="as-footer-nib-icon"
              width={24}
              height={48}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
            <span className="as-footer-wing" aria-hidden="true" />
          </div>

          <Link href="/" className="as-footer-brand" aria-label="Amanah Saais home">
            <img
              src={logoSrc}
              alt="Amanah Saais"
              className="as-footer-logo"
              width={240}
              height={60}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </Link>

          <div className="as-footer-cta-wrap">
            <Link href="/books" className="as-btn as-btn-outline">
              View Book
            </Link>
          </div>

          <nav className="as-footer-socials" aria-label="Social links">
            <a
              href={BRAND_ASSETS.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="as-social-pill"
              aria-label="Amanah Saais on Instagram"
              title="Instagram"
            >
              IG
            </a>
            <a
              href={BRAND_ASSETS.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              className="as-social-pill"
              aria-label="Amanah Saais on TikTok"
              title="TikTok"
            >
              TT
            </a>
            <a
              href={BRAND_ASSETS.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="as-social-pill"
              aria-label="Amanah Saais on LinkedIn"
              title="LinkedIn"
            >
              IN
            </a>
            <a
              href={`mailto:${BRAND_ASSETS.email}`}
              className="as-social-pill"
              aria-label="Email Amanah Saais"
              title={BRAND_ASSETS.email}
            >
              MAIL
            </a>
            <a
              href={BRAND_ASSETS.substackUrl}
              target="_blank"
              rel="noreferrer"
              className="as-social-pill"
              aria-label="Amanah Saais on Substack"
              title="Substack"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
              </svg>
            </a>
          </nav>
        </div>

        <div className="as-gold-rule" />

        <div className="as-footer-bottom">
          <div>
            <span>Built for </span>
            <strong>Amanah Saais</strong>
          </div>
          <div className="as-footer-bottom-right">
            <p>Arcane du Beltah: Island Nights</p>
            <span className="as-sep" aria-hidden="true">·</span>
            <Link href="/admin" className="as-footer-studio-link">
              Author Studio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
