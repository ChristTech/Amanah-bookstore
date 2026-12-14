'use client';

import React, { Suspense, lazy } from 'react';
import { useTheme } from '@/context/ThemeContext';

const PurchaseModal = lazy(() => import('@/components/PurchaseModal/PurchaseModal'));
const SampleReaderModal = lazy(
  () => import('@/components/SampleReaderModal/SampleReaderModal')
);

export default function LazyModals() {
  const { purchaseBook, sampleBook } = useTheme();

  if (!purchaseBook && !sampleBook) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      {purchaseBook ? <PurchaseModal /> : null}
      {sampleBook ? <SampleReaderModal /> : null}
    </Suspense>
  );
}
