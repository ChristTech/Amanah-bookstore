'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function BookAtmosphere() {
  const pathname = usePathname();
  const ribbonFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const applyProgress = () => {
      rafId = 0;
      const el = ribbonFillRef.current;
      if (!el) return;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        docHeight <= 0 ? 0 : Math.min(1, Math.max(0, scrollTop / docHeight));
      el.style.transform = `scaleX(${ratio})`;
    };

    const scheduleProgress = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(applyProgress);
    };

    applyProgress();
    window.addEventListener('scroll', scheduleProgress, { passive: true });
    window.addEventListener('resize', scheduleProgress, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleProgress);
      window.removeEventListener('resize', scheduleProgress);
    };
  }, [pathname]);

  useEffect(() => {
    const SELECTOR =
      '.as-reveal, .as-book-card, .as-process-card, .as-journal-card, .as-service-leaf, .as-podcast-card, .as-chapter-rule, .as-spread-sheet';

    if (!('IntersectionObserver' in window)) {
      document
        .querySelectorAll(SELECTOR)
        .forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observed = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.05 }
    );

    const scan = () => {
      const targets = document.querySelectorAll(SELECTOR);
      const viewportThreshold = window.innerHeight * 0.98;
      targets.forEach((el, index) => {
        if (el.classList.contains('is-visible') || observed.has(el)) return;
        observed.add(el);
        (el as HTMLElement).style.setProperty(
          '--reveal-delay',
          `${Math.min((index % 6) * 70, 350)}ms`
        );
        const rect = el.getBoundingClientRect();
        if (rect.height > 0 && rect.top < viewportThreshold && rect.bottom > 0) {
          el.classList.add('is-visible');
        } else {
          observer.observe(el);
        }
      });
    };

    let mutationObserver: MutationObserver | null = null;
    let debounceTimer: number | null = null;

    const scheduleScan = () => {
      if (debounceTimer !== null) return;
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        scan();
      }, 220);
    };

    const timerId = window.setTimeout(() => {
      scan();
      mutationObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.addedNodes.length > 0) {
            scheduleScan();
            return;
          }
        }
      });
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }, 350);

    return () => {
      window.clearTimeout(timerId);
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      mutationObserver?.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return (
    <>
      {/* Tactile Paper Grain Overlay */}
      <div className="as-paper-grain" aria-hidden="true" />

      {/* Gilded Book Margin Frame */}
      <div className="as-book-margin-frame" aria-hidden="true">
        <span className="as-corner-ornament as-corner-tl" />
        <span className="as-corner-ornament as-corner-tr" />
        <span className="as-corner-ornament as-corner-bl" />
        <span className="as-corner-ornament as-corner-br" />
      </div>

      {/* Silk Reading Progress Bookmark Ribbon */}
      <div className="as-reading-ribbon-track" aria-hidden="true">
        <div
          ref={ribbonFillRef}
          className="as-reading-ribbon-fill"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </>
  );
}
