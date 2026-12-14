'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { BRAND_ASSETS } from '@/data/catalogue';

interface BrandOrnamentProps {
  variant?: 'folio' | 'leaf' | 'inner-page' | 'mini';
}

export default function BrandOrnament({ variant = 'folio' }: BrandOrnamentProps) {
  const { theme } = useTheme();
  const isAlwaysLightPaper = variant === 'inner-page' || variant === 'mini';
  const iconSrc =
    isAlwaysLightPaper || theme !== 'dark'
      ? BRAND_ASSETS.iconLightBg
      : BRAND_ASSETS.iconDarkBg;

  if (variant === 'folio') {
    return (
      <span className="as-folio-brand-mark">
        <span className="as-folio-brand-dash" />
        <img
          src={iconSrc}
          alt=""
          className="as-folio-brand-icon"
          width={12}
          height={22}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        <span className="as-folio-brand-dash" />
      </span>
    );
  }

  if (variant === 'mini') {
    return (
      <img
        src={iconSrc}
        alt=""
        className="as-flip-brand-icon"
        width={6}
        height={10}
        decoding="async"
        referrerPolicy="no-referrer"
      />
    );
  }

  if (variant === 'inner-page') {
    return (
      <img
        src={iconSrc}
        alt=""
        className="as-inner-page-brand-icon"
        width={14}
        height={24}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <img
      src={iconSrc}
      alt=""
      className="as-leaf-brand-icon"
      width={12}
      height={22}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );
}
