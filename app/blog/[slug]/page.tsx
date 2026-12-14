'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { BRAND_ASSETS } from '@/data/catalogue';
import { useTheme } from '@/context/ThemeContext';
import { useCatalogue } from '@/context/CatalogueContext';
import BrandOrnament from '@/components/BrandOrnament/BrandOrnament';

export default function BlogPostDetailPage() {
  const params = useParams<{ slug?: string }>();
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const { theme } = useTheme();
  const { blogPosts, getBlogPostById } = useCatalogue();

  const iconSrc = theme === 'dark' ? BRAND_ASSETS.iconDarkBg : BRAND_ASSETS.iconLightBg;
  const post = getBlogPostById(slug);
  const relatedPosts = blogPosts.filter((p) => p.id !== slug).slice(0, 3);

  if (!post) {
    return (
      <div className="as-page-wrapper">
        <section className="as-section">
          <div className="as-container">
            <div className="as-studio-auth-card">
              <span className="as-eyebrow">Blog</span>
              <h1 className="as-section-title">Article not found</h1>
              <p className="as-section-desc">
                This journal note may have been moved or unpublished. Explore the latest essays
                from Amanah Saais below.
              </p>
              <Link href="/blog" className="as-btn as-btn-gold">
                <span>Back to Blog</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const paragraphs = post.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="as-page-wrapper">
      <section className="as-page-banner">
        <div className="as-container as-banner-split">
          <div className="as-reveal is-visible">
            <nav className="as-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <Link href="/blog">Blog</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <span aria-current="page">{post.category}</span>
            </nav>
            <h1 className="as-page-banner-title as-blog-detail-banner-title">
              {post.title}
            </h1>
          </div>
          <Link href="/blog" className="as-btn as-btn-outline as-btn-sm">
            <span>← All Posts</span>
          </Link>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule is-visible" />
      </div>

      <section className="as-section">
        <div className="as-container">
          <article className="as-blog-article-sheet">
            <div className="as-page-folio-head">
              <span>{post.category}</span>
              <span className="as-folio-rule" />
              <span>{post.readTime || post.date || 'Amanah Saais'}</span>
            </div>

            <header className="as-blog-article-header">
              <img
                src={iconSrc}
                alt=""
                className="as-verso-nib"
                width={18}
                height={42}
                referrerPolicy="no-referrer"
              />
              <div className="as-unboxed-meta">
                <span>{post.category}</span>
                {post.date && (
                  <>
                    <span className="as-sep" aria-hidden="true">·</span>
                    <time>{post.date}</time>
                  </>
                )}
                {post.readTime && (
                  <>
                    <span className="as-sep" aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                  </>
                )}
              </div>
              <p className="as-blog-article-lede">{post.excerpt}</p>
            </header>

            {post.image && (
              <figure className="as-blog-article-cover">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              </figure>
            )}

            <div className="as-blog-article-prose">
              {paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={idx === 0 ? 'as-book-dropcap-prose' : 'as-blog-paragraph'}
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="as-gold-rule" />

            <footer className="as-blog-article-footer">
              <div className="as-blog-article-actions">
                <Link href="/blog" className="as-btn as-btn-outline as-btn-sm">
                  <span>← Back to Blog</span>
                </Link>
                {post.externalUrl && (
                  <a
                    href={post.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="as-btn as-btn-gold as-btn-sm"
                  >
                    <span>Read External Post ↗</span>
                  </a>
                )}
                <Link href="/books" className="as-btn as-btn-outline as-btn-sm">
                  <span>Explore Books</span>
                </Link>
              </div>
            </footer>

            <div className="as-page-folio-foot" aria-hidden="true">
              <BrandOrnament variant="folio" />
            </div>
          </article>
        </div>
      </section>

      {relatedPosts.length > 0 && (
        <>
          <div className="as-container">
            <div className="as-gold-rule as-chapter-rule" />
          </div>
          <section className="as-section" aria-labelledby="more-journal-heading">
            <div className="as-container">
              <div className="as-section-header-split as-reveal is-visible">
                <div>
                  <span className="as-eyebrow">Continue Reading</span>
                  <h2 id="more-journal-heading" className="as-section-title">
                    More from the journal
                  </h2>
                </div>
                <Link href="/blog" className="as-btn as-btn-outline as-btn-sm">
                  <span>All Posts</span>
                </Link>
              </div>

              <div className="as-journal-grid">
                {relatedPosts.map((rel) => {
                  const isExt = Boolean(rel.externalUrl);
                  const href = isExt ? rel.externalUrl! : `/blog/${rel.id}`;
                  return (
                    <article key={rel.id} className="as-journal-card is-visible">
                      {isExt ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="as-blog-card-link"
                          aria-label={rel.title}
                        >
                          <div className="as-journal-img-link">
                            <img
                              src={rel.image}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="as-journal-img"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="as-journal-body">
                            <div className="as-unboxed-meta">
                              <span>{rel.category}</span>
                              {rel.date && (
                                <>
                                  <span className="as-sep" aria-hidden="true">·</span>
                                  <time>{rel.date}</time>
                                </>
                              )}
                            </div>
                            <h3 className="as-journal-title">{rel.title}</h3>
                            <p className="as-journal-text">{rel.excerpt}</p>
                          </div>
                        </a>
                      ) : (
                        <Link href={href} className="as-blog-card-link">
                          <div className="as-journal-img-link">
                            <img
                              src={rel.image}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="as-journal-img"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="as-journal-body">
                            <div className="as-unboxed-meta">
                              <span>{rel.category}</span>
                              {rel.date && (
                                <>
                                  <span className="as-sep" aria-hidden="true">·</span>
                                  <time>{rel.date}</time>
                                </>
                              )}
                            </div>
                            <h3 className="as-journal-title">{rel.title}</h3>
                            <p className="as-journal-text">{rel.excerpt}</p>
                          </div>
                        </Link>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
