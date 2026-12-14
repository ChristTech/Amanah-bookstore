'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { BRAND_ASSETS } from '@/data/catalogue';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Books', href: '/books' },
  { label: 'Blog', href: '/blog' },
  { label: 'Podcast', href: '/podcast' },
  { label: 'Contact', href: '/#contact' },
];

export default function Header() {
  const { theme } = useTheme();
  const { storeSettings } = useCatalogue();
  const pathname = usePathname() || '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/#contact') return pathname === '/contact';
    return pathname.startsWith(href);
  };

  const logoSrc = theme === 'dark' ? BRAND_ASSETS.logoDarkBg : BRAND_ASSETS.logoLightBg;

  return (
    <>
      {storeSettings.announcementActive && storeSettings.announcementText.trim() && (
        <output className="as-announcement-bar">
          <div className="as-container as-announcement-inner">
            <span aria-hidden="true">✦</span>
            <span>{storeSettings.announcementText}</span>
            <span aria-hidden="true">✦</span>
          </div>
        </output>
      )}
      <header className={`as-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="as-container as-header-inner">
          {/* Zone 1: Official Brand Wordmark & Integrated Pen Nib */}
          <Link href="/" className="as-brand-link" aria-label="Amanah Saais home">
            <img
              src={logoSrc}
              alt="Amanah Saais"
              className="as-brand-logo"
              width={220}
              height={54}
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
            />
          </Link>

          {/* Zone 2: Primary Navigation */}
          <nav className="as-nav-desktop" aria-label="Primary">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`as-nav-link ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Social Mini Links + Theme Toggle + Mobile Menu */}
          <div className="as-header-actions">
            <div className="as-header-socials" aria-label="Social links">
              <span className="as-header-socials-label">Social Links:</span>
              <div className="as-header-socials-list">
                <a
                  href={BRAND_ASSETS.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Amanah Saais on Instagram"
                  title="Instagram"
                >
                  IG
                </a>
                <a
                  href={BRAND_ASSETS.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Amanah Saais on TikTok"
                  title="TikTok"
                >
                  TT
                </a>
                <a
                  href={BRAND_ASSETS.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Amanah Saais on LinkedIn"
                  title="LinkedIn"
                >
                  IN
                </a>
                <a
                  href={`mailto:${BRAND_ASSETS.email}`}
                  aria-label="Email Amanah Saais"
                  title={BRAND_ASSETS.email}
                >
                  MAIL
                </a>
                <a
                  href={BRAND_ASSETS.substackUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Amanah Saais on Substack"
                  title="Substack"
                  className="as-substack-mini"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
                  </svg>
                </a>
              </div>
            </div>

            <ThemeToggle />

            <button
              type="button"
              className="as-mobile-trigger"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M10 17h10" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        className={`as-mobile-overlay ${mobileMenuOpen ? 'is-open' : ''}`}
        aria-hidden={!mobileMenuOpen}
      >
        <button
          type="button"
          className="as-backdrop-dismiss"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close mobile menu backdrop"
          tabIndex={mobileMenuOpen ? 0 : -1}
        />
        <aside
          className={`as-mobile-drawer ${mobileMenuOpen ? 'is-open' : ''}`}
          aria-label="Primary"
        >
          <div className="as-mobile-drawer-head">
            <img
              src={logoSrc}
              alt="Amanah Saais"
              className="as-mobile-logo"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
            <button
              type="button"
              className="as-drawer-close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <div className="as-gold-rule" />

          <nav className="as-mobile-nav-list">
            {navItems.map((item, idx) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`as-mobile-nav-link ${active ? 'is-active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="as-mobile-nav-num">0{idx + 1}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="as-mobile-drawer-foot">
            <div className="as-mobile-socials">
              <span>Social Links:</span>
              <div>
                <a
                  href={BRAND_ASSETS.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Amanah Saais on Instagram"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  IG
                </a>
                <a
                  href={BRAND_ASSETS.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Amanah Saais on TikTok"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  TT
                </a>
                <a
                  href={BRAND_ASSETS.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Amanah Saais on LinkedIn"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  IN
                </a>
                <a
                  href={`mailto:${BRAND_ASSETS.email}`}
                  aria-label="Email Amanah Saais"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  MAIL
                </a>
                <a
                  href={BRAND_ASSETS.substackUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Amanah Saais on Substack"
                >
                  Substack ↗
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
