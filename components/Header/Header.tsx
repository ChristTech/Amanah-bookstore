'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { BRAND_ASSETS } from '@/data/catalogue';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import SocialIconLinks from '@/components/SocialIcons/SocialIcons';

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
              <div className="as-header-socials-list">
                <SocialIconLinks variant="header" />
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
            <nav className="as-mobile-socials" aria-label="Social links">
              <div className="as-mobile-socials-icons">
                <SocialIconLinks
                  variant="mobile"
                  onLinkClick={() => setMobileMenuOpen(false)}
                />
              </div>
            </nav>
          </div>
        </aside>
      </div>
    </>
  );
}
