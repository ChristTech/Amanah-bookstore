'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { BRAND_ASSETS } from '@/data/catalogue';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { formatAudioTime, isDirectAudioUrl } from '@/lib/pricing';
import {
  parsePodcastScript,
  getActiveScriptCueIndex,
  getScriptCueSeekTime,
} from '@/lib/podcastScript';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

const SPECTROGRAM_BARS = [
  0.28, 0.52, 0.38, 0.76, 0.46, 0.92, 0.62, 0.84, 0.41, 0.96,
  0.58, 0.78, 0.34, 0.88, 0.66, 0.50, 0.94, 0.72, 0.44, 0.82,
  0.56, 0.90, 0.48, 0.70, 0.36, 0.60, 0.42, 0.26,
];

export default function PodcastPage() {
  const { theme } = useTheme();
  const { podcasts: podcastEpisodes } = useCatalogue();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);
  const [playerNotice, setPlayerNotice] = useState<string | null>(null);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);

  const spreadRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scriptScrollRef = useRef<HTMLDivElement | null>(null);
  const cueRefs = useRef<Array<HTMLElement | null>>([]);
  const isProgrammaticScrollRef = useRef(false);
  const scrollResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;
  const safeIndex = activeIndex < podcastEpisodes.length ? activeIndex : 0;
  const activeEpisode = podcastEpisodes[safeIndex] || podcastEpisodes[0];
  const episodeCount = podcastEpisodes.length;

  const hasDirectAudio = Boolean(
    activeEpisode?.audioUrl && isDirectAudioUrl(activeEpisode.audioUrl)
  );
  const hasExternalAudio = Boolean(
    activeEpisode?.audioUrl && !isDirectAudioUrl(activeEpisode.audioUrl)
  );

  const scriptCues = useMemo(
    () => parsePodcastScript(activeEpisode?.script || ''),
    [activeEpisode?.script]
  );

  const activeCueIndex = useMemo(
    () => getActiveScriptCueIndex(scriptCues, currentTime, duration),
    [scriptCues, currentTime, duration]
  );

  const isPlaybackActive = isPlaying || currentTime > 0;

  const resetPlaybackState = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setHoverRatio(null);
    setPlayerNotice(null);
    setAutoScrollEnabled(true);
    if (scriptScrollRef.current) {
      scriptScrollRef.current.scrollTop = 0;
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
      if (scrollResetTimerRef.current) {
        clearTimeout(scrollResetTimerRef.current);
      }
    };
  }, []);

  // Auto-scroll the active script cue smoothly inside the recto page container
  useEffect(() => {
    if (!isPlaying || !autoScrollEnabled || activeCueIndex < 0) return;
    const container = scriptScrollRef.current;
    const cueEl = cueRefs.current[activeCueIndex];
    if (!container || !cueEl) return;

    const targetTop = Math.max(0, cueEl.offsetTop - container.clientHeight * 0.34);
    isProgrammaticScrollRef.current = true;
    container.scrollTo({ top: targetTop, behavior: 'smooth' });

    if (scrollResetTimerRef.current) {
      clearTimeout(scrollResetTimerRef.current);
    }
    scrollResetTimerRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 650);
  }, [activeCueIndex, isPlaying, autoScrollEnabled]);

  const goPrev = () => {
    resetPlaybackState();
    setActiveIndex((prev) => (prev === 0 ? episodeCount - 1 : prev - 1));
  };

  const goNext = () => {
    resetPlaybackState();
    setActiveIndex((prev) => (prev === episodeCount - 1 ? 0 : prev + 1));
  };

  const selectEpisode = (idx: number) => {
    if (idx !== safeIndex) {
      resetPlaybackState();
      setActiveIndex(idx);
    }
    if (typeof window !== 'undefined' && window.innerWidth <= 768 && spreadRef.current) {
      spreadRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTogglePlay = async () => {
    if (!hasDirectAudio) {
      setPlayerNotice(
        `Audio for "${activeEpisode.title}" is ${activeEpisode.status.toLowerCase()}. Check back once published.`
      );
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    setPlayerNotice(null);
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        setPlayerNotice('Unable to play audio right now. Please try again.');
      }
    }
  };

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(event.target.value);
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(nextTime)) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleCueJump = (cueIndex: number) => {
    const audio = audioRef.current;
    if (!hasDirectAudio || !audio) return;
    const seekTime = getScriptCueSeekTime(scriptCues, cueIndex, duration);
    if (seekTime === null) return;
    audio.currentTime = seekTime;
    setCurrentTime(seekTime);
    setAutoScrollEnabled(true);
  };

  const handleToggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !isMuted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleSpectrogramPointerMove = (event: React.PointerEvent<HTMLInputElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setHoverRatio(ratio);
  };

  const handleManualScriptInteraction = () => {
    if (isPlaying && !isProgrammaticScrollRef.current) {
      setAutoScrollEnabled(false);
    }
  };

  const handleResumeAutoScroll = () => {
    setAutoScrollEnabled(true);
    const container = scriptScrollRef.current;
    const cueEl = activeCueIndex >= 0 ? cueRefs.current[activeCueIndex] : null;
    if (container && cueEl) {
      const targetTop = Math.max(0, cueEl.offsetTop - container.clientHeight * 0.34);
      isProgrammaticScrollRef.current = true;
      container.scrollTo({ top: targetTop, behavior: 'smooth' });
      if (scrollResetTimerRef.current) {
        clearTimeout(scrollResetTimerRef.current);
      }
      scrollResetTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 650);
    }
  };

  const progressRatio =
    hasDirectAudio && duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;

  const hoverPreviewTime =
    hasDirectAudio && duration > 0 && hoverRatio !== null ? hoverRatio * duration : null;

  const canSeek = hasDirectAudio && duration > 0;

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
          <p className="as-banner-chapter-label">Audio Anthology</p>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule is-visible" />
      </div>

      {/* 1. Open-Book Audio Anthology Spread */}
      <section className="as-section" aria-labelledby="podcast-featured-heading">
        <div className="as-container" ref={spreadRef}>
          {hasDirectAudio && (
            <audio
              ref={audioRef}
              preload="metadata"
              src={activeEpisode.audioUrl}
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setDuration(dur);
              }}
              onTimeUpdate={(e) => {
                setCurrentTime(e.currentTarget.currentTime);
              }}
              onEnded={() => {
                setIsPlaying(false);
                setCurrentTime(0);
              }}
              onError={() => {
                setIsPlaying(false);
                setPlayerNotice('Could not load audio for this episode.');
              }}
            >
              <track kind="captions" />
            </audio>
          )}

          <div
            className={`as-spread-sheet as-podcast-spread is-visible ${
              isPlaying ? 'is-playing' : ''
            }`}
          >
            {/* Left Page (Verso): Podcast Banner with Play/Pause Overlay + Spectrogram Seeker */}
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
                    <div className="as-podcast-sleeve-scrim" aria-hidden="true" />

                    {/* Play / Pause Control centered on top of the podcast banner */}
                    {hasExternalAudio ? (
                      <a
                        href={activeEpisode.audioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="as-podcast-banner-play"
                        aria-label={`Play ${activeEpisode.title} on external platform`}
                        title="Play episode"
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14z" />
                        </svg>
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={`as-podcast-banner-play ${isPlaying ? 'is-playing' : ''}`}
                        onClick={handleTogglePlay}
                        aria-label={
                          isPlaying
                            ? `Pause ${activeEpisode.title}`
                            : `Play ${activeEpisode.title}`
                        }
                        aria-pressed={isPlaying}
                      >
                        {isPlaying ? (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <rect x="6" y="5" width="4.5" height="14" rx="1" />
                            <rect x="13.5" y="5" width="4.5" height="14" rx="1" />
                          </svg>
                        ) : (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14z" />
                          </svg>
                        )}
                      </button>
                    )}
                  </figure>
                </div>

                {/* Interactive Spectrogram Seeker */}
                <section
                  className="as-spectrogram-block"
                  aria-label="Podcast spectrogram audio seeker"
                >
                  <div
                    className={`as-spectrogram-seeker ${isPlaying ? 'is-active' : ''} ${
                      canSeek ? 'is-seekable' : 'is-disabled'
                    }`}
                  >
                    <div className="as-spectrogram-bars" aria-hidden="true">
                      {SPECTROGRAM_BARS.map((heightRatio, idx) => {
                        const barPos = (idx + 0.5) / SPECTROGRAM_BARS.length;
                        const isPlayed = progressRatio > 0 && barPos <= progressRatio;
                        const isHovered =
                          canSeek &&
                          hoverRatio !== null &&
                          barPos <= hoverRatio &&
                          !isPlayed;

                        return (
                          <span
                            key={idx}
                            className={`as-spectrogram-bar ${isPlayed ? 'is-played' : ''} ${
                              isHovered ? 'is-hovered' : ''
                            }`}
                            style={{
                              height: `${Math.round(heightRatio * 42)}px`,
                              animationDelay: `${(idx % 7) * 0.16}s`,
                            }}
                          />
                        );
                      })}
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={duration > 0 ? duration : 100}
                      step={0.1}
                      value={hasDirectAudio ? currentTime : 0}
                      onChange={handleSeek}
                      onPointerMove={handleSpectrogramPointerMove}
                      onPointerLeave={() => setHoverRatio(null)}
                      disabled={!canSeek}
                      className="as-spectrogram-range"
                      aria-label={
                        canSeek
                          ? `Seek ${activeEpisode.title}`
                          : `${activeEpisode.title} timeline (${activeEpisode.status})`
                      }
                    />
                  </div>

                  <div className="as-podcast-meta-bar">
                    <span className="as-podcast-meta-status">
                      {hasExternalAudio
                        ? 'External stream'
                        : isPlaying
                          ? 'Now playing'
                          : hasDirectAudio
                            ? 'Tap banner to play'
                            : activeEpisode.status}
                    </span>

                    <div className="as-podcast-meta-right">
                      <span className="as-podcast-time-readout">
                        {hoverPreviewTime !== null
                          ? `${formatAudioTime(hoverPreviewTime)} / ${formatAudioTime(duration)}`
                          : hasDirectAudio
                            ? `${formatAudioTime(currentTime)} / ${
                                duration > 0
                                  ? formatAudioTime(duration)
                                  : activeEpisode.duration || '0:00'
                              }`
                            : activeEpisode.duration || '0:00'}
                      </span>

                      {hasDirectAudio && (
                        <button
                          type="button"
                          className="as-podcast-mute-btn"
                          onClick={handleToggleMute}
                          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                          aria-pressed={isMuted}
                          title={isMuted ? 'Unmute' : 'Mute'}
                        >
                          {isMuted ? (
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M11 5 6 9H2v6h4l5 4V5z" />
                              <path d="m22 9-6 6" />
                              <path d="m16 9 6 6" />
                            </svg>
                          ) : (
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M11 5 6 9H2v6h4l5 4V5z" />
                              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                            </svg>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {playerNotice && (
                    <output className="as-podcast-player-notice">
                      {playerNotice}
                    </output>
                  )}
                </section>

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
                      const isActive = idx === safeIndex;
                      return (
                        <button
                          key={ep.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`as-folio-dot ${isActive ? 'is-active' : ''}`}
                          onClick={() => selectEpisode(idx)}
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

            {/* Right Page (Recto): Auto-Scrolling Episode Script Reader */}
            <div className="as-spread-page as-spread-recto as-podcast-recto">
              <div className="as-page-folio-head">
                <span>{activeEpisode.label}</span>
                <span className="as-folio-rule" />
                <span>II</span>
              </div>

              <article
                key={activeEpisode.id}
                className="as-podcast-script-panel as-page-turn-anim"
              >
                <header className="as-podcast-script-head">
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

                  <h2 id="podcast-featured-heading" className="as-podcast-script-title">
                    {activeEpisode.title}
                  </h2>

                  <div className="as-podcast-script-toolbar">
                    <span className="as-eyebrow">
                      {scriptCues.length > 0 ? 'Episode Script' : 'Episode Notes'}
                    </span>

                    {scriptCues.length > 0 && (
                      autoScrollEnabled ? (
                        <button
                          type="button"
                          className="as-podcast-autoscroll-btn"
                          onClick={() => setAutoScrollEnabled(false)}
                        >
                          Auto-scroll on
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="as-podcast-autoscroll-btn is-paused"
                          onClick={handleResumeAutoScroll}
                        >
                          Resume auto-scroll
                        </button>
                      )
                    )}
                  </div>
                </header>

                {scriptCues.length > 0 ? (
                  <div
                    ref={scriptScrollRef}
                    className="as-podcast-script-scroll"
                    onWheel={handleManualScriptInteraction}
                    onTouchMove={handleManualScriptInteraction}
                    aria-label={`${activeEpisode.title} transcript`}
                  >
                    {scriptCues.map((cue, idx) => {
                      const isCurrent = isPlaybackActive && idx === activeCueIndex;
                      const isSpoken = isPlaybackActive && idx < activeCueIndex;
                      const cueClass = `as-podcast-script-cue ${
                        isCurrent ? 'is-active' : ''
                      } ${isSpoken ? 'is-spoken' : ''}`;

                      if (canSeek) {
                        return (
                          <button
                            key={cue.id}
                            ref={(el) => {
                              cueRefs.current[idx] = el;
                            }}
                            type="button"
                            className={`${cueClass} is-clickable`}
                            onClick={() => handleCueJump(idx)}
                            aria-current={isCurrent ? 'true' : undefined}
                          >
                            {cue.timeSec !== null && (
                              <span className="as-podcast-script-time">
                                {cue.timeLabel || formatAudioTime(cue.timeSec)}
                              </span>
                            )}
                            <span className="as-podcast-script-text">{cue.text}</span>
                          </button>
                        );
                      }

                      return (
                        <p
                          key={cue.id}
                          ref={(el) => {
                            cueRefs.current[idx] = el;
                          }}
                          className={cueClass}
                          aria-current={isCurrent ? 'true' : undefined}
                        >
                          {cue.timeSec !== null && (
                            <span className="as-podcast-script-time">
                              {cue.timeLabel || formatAudioTime(cue.timeSec)}
                            </span>
                          )}
                          <span className="as-podcast-script-text">{cue.text}</span>
                        </p>
                      );
                    })}
                  </div>
                ) : (
                  <div className="as-podcast-script-empty">
                    <p className="as-book-dropcap-prose">{activeEpisode.summary}</p>
                    <div className="as-gold-rule" />
                    <p className="as-podcast-script-empty-note">
                      No script has been uploaded for this episode yet. Once published, the full
                      transcript will appear here and scroll automatically alongside the audio.
                    </p>
                  </div>
                )}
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
              const isSelected = idx === safeIndex;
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
