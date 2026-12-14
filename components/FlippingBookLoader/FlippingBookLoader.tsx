'use client';

import React, { useEffect, useState } from 'react';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

interface FlippingBookLoaderProps {
  label?: string;
  variant?: 'fullscreen' | 'inline';
  exiting?: boolean;
  delayMs?: number;
  className?: string;
}

const TURNING_PAGES = [1, 2, 3, 4, 5] as const;

export default function FlippingBookLoader({
  label = 'Loading…',
  variant = 'inline',
  exiting = false,
  delayMs = 0,
  className = '',
}: FlippingBookLoaderProps) {
  const [delayedReady, setDelayedReady] = useState(false);

  useEffect(() => {
    if (delayMs <= 0) return;
    const timer = window.setTimeout(() => {
      setDelayedReady(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  if (delayMs > 0 && !delayedReady) return null;

  const isFullscreen = variant === 'fullscreen';

  return (
    <output
      aria-live="polite"
      aria-busy={!exiting}
      className={[
        isFullscreen ? 'as-flip-loader-overlay' : 'as-flip-loader-inline',
        exiting ? 'is-exiting' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="as-flip-loader-stage">
        <div className="as-flip-book-scene" aria-hidden="true">
          <div className="as-flip-book">
            {/* Hardcover Boards & Page Block Stack */}
            <div className="as-flip-book-cover as-flip-book-cover-left" />
            <div className="as-flip-book-cover as-flip-book-cover-right" />

            {/* Resting Left & Right Open Pages */}
            <div className="as-flip-book-base as-flip-book-base-left">
              <span className="as-flip-folio">I</span>
              <span className="as-flip-line as-flip-line-lg" />
              <span className="as-flip-line as-flip-line-md" />
              <span className="as-flip-line as-flip-line-lg" />
              <span className="as-flip-line as-flip-line-sm" />
              <span className="as-flip-ornament">
                <BrandOrnament variant="mini" />
              </span>
            </div>

            <div className="as-flip-book-base as-flip-book-base-right">
              <span className="as-flip-folio">II</span>
              <span className="as-flip-line as-flip-line-md" />
              <span className="as-flip-line as-flip-line-lg" />
              <span className="as-flip-line as-flip-line-lg" />
              <span className="as-flip-line as-flip-line-sm" />
              <span className="as-flip-ornament">
                <BrandOrnament variant="mini" />
              </span>
            </div>

            {/* Staggered 3D Turning Leaves */}
            {TURNING_PAGES.map((pageNum) => (
              <div
                key={pageNum}
                className={`as-flip-page as-flip-page-${pageNum}`}
              >
                <div className="as-flip-page-face as-flip-page-front">
                  <span className="as-flip-line as-flip-line-md" />
                  <span className="as-flip-line as-flip-line-lg" />
                  <span className="as-flip-line as-flip-line-lg" />
                  <span className="as-flip-line as-flip-line-sm" />
                </div>
                <div className="as-flip-page-face as-flip-page-back">
                  <span className="as-flip-line as-flip-line-lg" />
                  <span className="as-flip-line as-flip-line-md" />
                  <span className="as-flip-line as-flip-line-lg" />
                  <span className="as-flip-line as-flip-line-sm" />
                </div>
              </div>
            ))}

            {/* Gilded Spine Hinge & Silk Bookmark Ribbon */}
            <div className="as-flip-book-spine" />
            <div className="as-flip-book-ribbon" />
          </div>
          <div className="as-flip-book-shadow" />
        </div>

        {label && <span className="as-flip-loader-label">{label}</span>}
      </div>
    </output>
  );
}
