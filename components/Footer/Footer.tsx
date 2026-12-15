'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { BRAND_ASSETS } from '@/data/catalogue';
import SocialIconLinks from '@/components/SocialIcons/SocialIcons';

export default function Footer() {
  const { theme } = useTheme();
  const logoSrc = theme === 'dark' ? BRAND_ASSETS.logoDarkBg : BRAND_ASSETS.logoLightBg;
  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;

  return (
    <footer className="as-footer">
      {/* Book Colophon Marquee Ribbon */}
      <Link href="/#contact" className="as-footer-marquee" aria-label="Let’s talk books — Explore the Amanah Saais Bookstore">
        <div className="as-marquee-track">
          <div className="as-marquee-group">
            <span>Let’s talk books <i aria-hidden="true">↗</i></span>
            <span className="as-marquee-ornament" aria-hidden="true">✦</span>
            <span>Explore all books <i aria-hidden="true">↗</i></span>
            <span className="as-marquee-ornament" aria-hidden="true">✦</span>
            <span>Let’s talk books <i aria-hidden="true">↗</i></span>
            <span className="as-marquee-ornament" aria-hidden="true">✦</span>
            <span>Explore all books <i aria-hidden="true">↗</i></span>
            <span className="as-marquee-ornament" aria-hidden="true">✦</span>
          </div>
          <div className="as-marquee-group" aria-hidden="true">
            <span>Let’s talk books <i>↗</i></span>
            <span className="as-marquee-ornament">✦</span>
            <span>Explore all books <i>↗</i></span>
            <span className="as-marquee-ornament">✦</span>
            <span>Let’s talk books <i>↗</i></span>
            <span className="as-marquee-ornament">✦</span>
            <span>Explore all books <i>↗</i></span>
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
              Explore Books
            </Link>
          </div>

          <nav className="as-footer-socials" aria-label="Social links">
            <SocialIconLinks variant="footer" />
          </nav>
        </div>

        <div className="as-gold-rule" />

        <div className="as-footer-bottom">
          <div>
            <span>Built for </span>
            <strong>Amanah Saais</strong>
          </div>
          <div className="as-footer-bottom-right">
            <p>Official Bookstore</p>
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
