'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BRAND_ASSETS, type BlogPost } from '@/data/catalogue';
import { useCatalogue } from '@/context/CatalogueContext';

function BlogPostCard({ post }: { post: BlogPost }) {
  const isExternal = Boolean(post.externalUrl);
  const href = isExternal ? post.externalUrl! : `/blog/${post.id}`;

  const renderCardContent = () => (
    <>
      <div className="as-journal-img-link">
        <img
          src={post.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="as-journal-img"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="as-journal-body">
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
        <h2 className="as-journal-title">{post.title}</h2>
        <p className="as-journal-text">{post.excerpt}</p>
        <span className="as-blog-read-link">
          {isExternal ? 'Read article ↗' : 'Read note →'}
        </span>
      </div>
    </>
  );

  return (
    <article className="as-journal-card is-visible">
      {isExternal ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="as-blog-card-link"
          aria-label={post.title}
        >
          {renderCardContent()}
        </a>
      ) : (
        <Link href={href} className="as-blog-card-link" aria-label={post.title}>
          {renderCardContent()}
        </Link>
      )}
    </article>
  );
}

export default function BlogArchivePage() {
  const { blogPosts } = useCatalogue();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = new Set<string>();
    blogPosts.forEach((post) => {
      if (post.category.trim()) unique.add(post.category.trim());
    });
    return ['All', ...Array.from(unique)];
  }, [blogPosts]);

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : 'All';

  const filteredPosts = useMemo(() => {
    if (activeCategory === 'All') return blogPosts;
    return blogPosts.filter((p) => p.category.trim() === activeCategory);
  }, [blogPosts, activeCategory]);

  return (
    <div className="as-page-wrapper">
      <section className="as-page-banner">
        <div className="as-container as-banner-split">
          <div className="as-reveal is-visible">
            <h1 className="as-page-banner-title">Blog</h1>
            <nav className="as-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <span aria-current="page">Blog</span>
            </nav>
          </div>
          <p className="as-banner-chapter-label">My Weekly Thoughts</p>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule is-visible" />
      </div>

      <section className="as-section" aria-labelledby="blog-archive-heading">
        <div className="as-container">
          <div className="as-section-header-split as-reveal is-visible">
            <div>
              <span className="as-eyebrow">Journal & Essays</span>
              <h2 id="blog-archive-heading" className="as-section-title">
                My weekly thoughts
              </h2>
              <p className="as-section-desc">
                Reflections on faith, courage, storytelling, and behind-the-scenes notes from
                Amanah Saais.
              </p>
            </div>
            <a
              href={BRAND_ASSETS.substackUrl}
              target="_blank"
              rel="noreferrer"
              className="as-btn as-btn-outline as-btn-sm"
            >
              <span>Follow on Substack ↗</span>
            </a>
          </div>

          {categories.length > 2 && (
            <div className="as-blog-filters" role="tablist" aria-label="Filter blog posts by category">
              {categories.map((cat) => {
                const isActive = cat === activeCategory;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`as-blog-filter-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {filteredPosts.length === 0 ? (
            <div className="as-studio-empty">
              <p>No blog posts found in this category yet.</p>
            </div>
          ) : (
            <div className="as-journal-grid">
              {filteredPosts.map((post) => (
                <BlogPostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
