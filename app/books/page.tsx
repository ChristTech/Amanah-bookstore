'use client';

import React from 'react';
import Link from 'next/link';
import { useCatalogue } from '@/context/CatalogueContext';
import BookCard from '@/components/BookCard/BookCard';

export default function BooksPage() {
  const { books } = useCatalogue();

  return (
    <div className="as-page-wrapper">
      <section className="as-page-banner">
        <div className="as-container as-banner-split">
          <div className="as-reveal is-visible">
            <h1 className="as-page-banner-title">Books</h1>
            <nav className="as-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="as-sep" aria-hidden="true">•</span>
              <span aria-current="page">Books</span>
            </nav>
          </div>
          <p className="as-banner-chapter-label">Explore the collection</p>
        </div>
      </section>

      <div className="as-container">
        <div className="as-gold-rule as-chapter-rule is-visible" />
      </div>

      <section className="as-section">
        <div className="as-container">
          <div className="as-books-grid">
            {books.map((book, index) => (
              <BookCard book={book} index={index} key={book.id} />
            ))}
          </div>

          <div className="as-folio-pagination" aria-label="Page 1">
            <span>1</span>
          </div>
        </div>
      </section>
    </div>
  );
}
