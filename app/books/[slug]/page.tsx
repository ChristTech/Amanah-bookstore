import React from 'react';
import { books, getBookBySlug } from '@/data/catalogue';
import BookDetailView from '@/components/BookDetailView/BookDetailView';

export function generateStaticParams() {
  return books.map((book) => ({
    slug: book.id,
  }));
}

export default async function BookSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fallbackBook = getBookBySlug(slug) || books[0];

  return <BookDetailView book={fallbackBook} slug={slug} />;
}
