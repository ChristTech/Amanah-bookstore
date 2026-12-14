'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { BRAND_ASSETS } from '@/data/catalogue';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { isDirectAudioUrl } from '@/lib/pricing';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

const WAVEFORM_BARS = [
  0.34, 0.62, 0.45, 0.88, 0.56, 0.96, 0.42, 0.78, 0.65,
  0.92, 0.5, 0.82, 0.38, 0.72, 0.54, 0.86, 0.48, 0.32,
];

export default function PodcastPage() {
  const { theme } = useTheme();
  const { podcasts: podcastEpisodes } = useCatalogue();
  const [activeIndex, setActiveIndex] = useState(0);
  const spreadRef = useRef<HTMLDivElement | null>(null);

  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;
  const safeIndex = activeIndex < podcastEpisodes.length ? activeIndex : 0;
  const activeEpisode = podcastEpisodes[safeIndex] || podcastEpisodes[0];
  const episodeCount = podcastEpisodes.length;

  const goPrev = () => {
    setActiveIndex((prev) => (prev === 0 ? episodeCount - 1 : prev - 1));
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev === episodeCount - 1 ? 0 : prev + 1));
  };

  const selectEpisode = (idx: number) => {
    setActiveIndex(idx);
    if (typeof window !== 'undefined' && window.innerWidth <= 768 && spreadRef.current) {
      spreadRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="as-page-wrapper">
      {/* Chapter Banner */}
      <section className="as-page-banner">
        <div className="as-container as-banner-split">
          <div className="as-reveal is-visible">
            <h1 className="as-page-banner-title">Podcast</h1>
            <nav className="as-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <span aria-current="page">Podcast</span>
            </nav>
          </div>
          <p className="as-banner-chapter-label">Coming Soon</p>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule is-visible" />
      </div>

      {/* 1. Open-Book Audio Anthology Spread */}
      <section className="as-section" aria-labelledby="podcast-featured-heading">
        <div className="as-container" ref={spreadRef}>
          <div className="as-spread-sheet as-podcast-spread is-visible">
            {/* Left Page (Verso): Framed Episode Artwork Sleeve + Breathing Gold Waveform */}
            <div className="as-spread-page as-spread-verso as-podcast-verso">
              <div className="as-page-folio-head">
                <span>I</span>
                <span className="as-folio-rule" />
                <span>Podcast</span>
              </div>

              <div className="as-podcast-stage">
                <div className="as-podcast-sleeve-wrap" key={`sleeve-${activeEpisode.id}`}>
                  <div className="as-podcast-vinyl-disc" aria-hidden="true">
                    <span className="as-podcast-vinyl-grooves" />
                    <span className="as-podcast-vinyl-label">
                      <img
                        src={iconSrc}
                        alt=""
                        className="as-podcast-vinyl-nib"
                        width={12}
                        height={24}
                        referrerPolicy="no-referrer"
                      />
                    </span>
                  </div>

                  <figure className="as-podcast-sleeve-frame as-page-turn-anim">
                    <img
                      src={activeEpisode.image}
                      alt={activeEpisode.title}
                      loading="eager"
                      className="as-podcast-sleeve-img"
                      referrerPolicy="no-referrer"
                    />
                  </figure>
                </div>

                {/* Ambient Gold Acoustic Waveform */}
                <div className="as-podcast-waveform" aria-hidden="true">
                  {WAVEFORM_BARS.map((heightRatio, idx) => (
                    <span
                      key={idx}
                      className="as-wave-bar"
                      style={{
                        height: `${Math.round(heightRatio * 34)}px`,
                        animationDelay: `${(idx % 6) * 0.22}s`,
                      }}
                    />
                  ))}
                </div>

                {/* Folio Episode Switcher Controls */}
                <div className="as-podcast-switcher" aria-label="Podcast episodes">
                  <button
                    type="button"
                    className="as-slider-arrow as-podcast-arrow"
                    onClick={goPrev}
                    aria-label="Previous episode"
                  >
                    <span aria-hidden="true">←</span>
                  </button>

                  <div className="as-podcast-folio-tabs" role="tablist" aria-label="Episode index">
                    {podcastEpisodes.map((ep, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={ep.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`as-folio-dot ${isActive ? 'is-active' : ''}`}
                          onClick={() => setActiveIndex(idx)}
                        >
                          <span>0{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="as-slider-arrow as-podcast-arrow"
                    onClick={goNext}
                    aria-label="Next episode"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>

              <div className="as-page-folio-foot" aria-hidden="true">
                <BrandOrnament variant="folio" />
              </div>
            </div>

            {/* Center Spine Gutter */}
            <div className="as-spread-spine" aria-hidden="true">
              <div className="as-spine-ribbon" />
            </div>

            {/* Right Page (Recto): Typeset Episode Leaf */}
            <div className="as-spread-page as-spread-recto as-podcast-recto">
              <div className="as-page-folio-head">
                <span>{activeEpisode.label}</span>
                <span className="as-folio-rule" />
                <span>II</span>
              </div>

              <article
                key={activeEpisode.id}
                className="as-podcast-recto-body as-page-turn-anim"
              >
                <img
                  src={iconSrc}
                  alt=""
                  className="as-verso-nib"
                  width={17}
                  height={44}
                  referrerPolicy="no-referrer"
                />

                <p className="as-unboxed-meta">
                  <span>{activeEpisode.label}</span>
                  <span className="as-sep" aria-hidden="true">·</span>
                  <span className="as-podcast-inline-status">{activeEpisode.status}</span>
                  {activeEpisode.duration && (
                    <>
                      <span className="as-sep" aria-hidden="true">·</span>
                      <span>{activeEpisode.duration}</span>
                    </>
                  )}
                </p>

                <h2 id="podcast-featured-heading" className="as-podcast-feature-title">
                  {activeEpisode.title}
                </h2>

                <p className="as-book-dropcap-prose">{activeEpisode.summary}</p>

                {activeEpisode.audioUrl && isDirectAudioUrl(activeEpisode.audioUrl) && (
                  <div className="as-podcast-player-wrap">
                    <audio
                      controls
                      preload="metadata"
                      src={activeEpisode.audioUrl}
                      className="as-podcast-audio-player"
                    >
                      <track kind="captions" />
                    </audio>
                  </div>
                )}

                <div className="as-gold-rule" />

                <div className="as-podcast-note-block">
                  <span className="as-eyebrow">Stories behind the stories</span>
                  <p className="as-editorial-prose">
                    Short, thoughtful audio notes from Amanah Saais are in preparation.
                  </p>
                </div>

                <div className="as-podcast-actions">
                  {activeEpisode.audioUrl && !isDirectAudioUrl(activeEpisode.audioUrl) && (
                    <a
                      href={activeEpisode.audioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="as-btn as-btn-gold"
                    >
                      <span>Listen Now ↗</span>
                    </a>
                  )}
                  <Link href="/books" className={activeEpisode.audioUrl && !isDirectAudioUrl(activeEpisode.audioUrl) ? 'as-btn as-btn-outline' : 'as-btn as-btn-gold'}>
                    <span>Books</span>
                  </Link>
                  <Link href="/#contact" className="as-btn as-btn-outline">
                    <span>Contact</span>
                  </Link>
                </div>
              </article>

              <div className="as-page-folio-foot" aria-hidden="true">
                <BrandOrnament variant="folio" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule" />
      </div>

      {/* 2. Interactive Episode Index Cards */}
      <section className="as-section" aria-labelledby="episodes-index-heading">
        <div className="as-container">
          <div className="as-section-header-split as-reveal is-visible">
            <div>
              <span className="as-eyebrow">Podcast</span>
              <h2 id="episodes-index-heading" className="as-section-title">
                Stories behind the stories
              </h2>
              <p className="as-section-desc">
                Short, thoughtful audio notes from Amanah Saais are in preparation.
              </p>
            </div>
            <span className="as-section-side-note">Coming Soon</span>
          </div>

          <div className="as-journal-grid">
            {podcastEpisodes.map((episode, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <article
                  key={episode.id}
                  className={`as-podcast-card as-podcast-card-interactive ${
                    isSelected ? 'is-selected' : ''
                  }`}
                >
                  <div className="as-leaf-corner-fold" aria-hidden="true" />
                  <button
                    type="button"
                    className="as-podcast-card-trigger"
                    onClick={() => selectEpisode(idx)}
                    aria-pressed={isSelected}
                    aria-label={`${episode.label}: ${episode.title}`}
                  >
                    <div className="as-journal-img-link">
                      <img
                        src={episode.image}
                        alt=""
                        loading="lazy"
                        className="as-journal-img"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="as-journal-body">
                      <div className="as-podcast-card-meta-row">
                        <span className="as-eyebrow">{episode.label}</span>
                        <span className="as-leaf-ornament" aria-hidden="true">
                          <BrandOrnament variant="leaf" />
                        </span>
                      </div>
                      <h3 className="as-journal-title">{episode.title}</h3>
                      <p className="as-journal-text">{episode.summary}</p>
                      <strong className="as-podcast-status">{episode.status}</strong>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>

          <div className="as-folio-pagination" aria-label="Page 1">
            <span>1</span>
          </div>
        </div>
      </section>
    </div>
  );
}
