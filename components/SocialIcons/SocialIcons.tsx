'use client';

import React from 'react';
import { BRAND_ASSETS } from '@/data/catalogue';

interface SocialIconLinksProps {
  variant: 'header' | 'mobile' | 'footer';
  onLinkClick?: () => void;
}

const ICON_SIZES: Record<SocialIconLinksProps['variant'], number> = {
  header: 16,
  mobile: 18,
  footer: 18,
};

function InstagramIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function LinkedInIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function MailIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="m3.5 6.5 8.5 6.2 8.5-6.2" />
    </svg>
  );
}

function SubstackIcon({ size }: { size: number }) {
  return (
    <svg
      width={Math.max(14, size - 2)}
      height={Math.max(14, size - 2)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
    </svg>
  );
}

export default function SocialIconLinks({ variant, onLinkClick }: SocialIconLinksProps) {
  const size = ICON_SIZES[variant];
  const itemClass =
    variant === 'footer'
      ? 'as-social-icon-btn'
      : variant === 'mobile'
        ? 'as-mobile-social-icon'
        : 'as-header-social-icon';

  const links = [
    {
      href: BRAND_ASSETS.instagramUrl,
      label: 'Amanah Saais on Instagram',
      title: 'Instagram',
      external: true,
      icon: <InstagramIcon size={size} />,
    },
    {
      href: BRAND_ASSETS.tiktokUrl,
      label: 'Amanah Saais on TikTok',
      title: 'TikTok',
      external: true,
      icon: <TikTokIcon size={size} />,
    },
    {
      href: BRAND_ASSETS.linkedinUrl,
      label: 'Amanah Saais on LinkedIn',
      title: 'LinkedIn',
      external: true,
      icon: <LinkedInIcon size={size} />,
    },
    {
      href: `mailto:${BRAND_ASSETS.email}`,
      label: 'Email Amanah Saais',
      title: BRAND_ASSETS.email,
      external: false,
      icon: <MailIcon size={size} />,
    },
    {
      href: BRAND_ASSETS.substackUrl,
      label: 'Amanah Saais on Substack',
      title: 'Substack',
      external: true,
      icon: <SubstackIcon size={size} />,
    },
  ];

  return (
    <>
      {links.map((item) => (
        <a
          key={item.title}
          href={item.href}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noreferrer' : undefined}
          className={itemClass}
          aria-label={item.label}
          title={item.title}
          onClick={onLinkClick}
        >
          {item.icon}
        </a>
      ))}
    </>
  );
}
