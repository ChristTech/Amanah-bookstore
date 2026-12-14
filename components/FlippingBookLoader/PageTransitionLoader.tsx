'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import FlippingBookLoader from '@/components/FlippingBookLoader/FlippingBookLoader';
import {
  createDelayedLoaderController,
  shouldTriggerRouteLoader,
  SLOW_LOAD_DELAY_MS,
  type DelayedLoaderController,
  type LoaderViewState,
} from '@/lib/routeTransition';

export default function PageTransitionLoader() {
  const pathname = usePathname() || '/';
  const [view, setView] = useState<LoaderViewState>({
    visible: false,
    exiting: false,
  });

  const controllerRef = useRef<DelayedLoaderController | null>(null);
  const lastPathRef = useRef<string>(pathname);

  useEffect(() => {
    const controller = createDelayedLoaderController({
      delayMs: SLOW_LOAD_DELAY_MS,
      onChange: setView,
    });
    controllerRef.current = controller;

    // Only track initial load if the document is still actively loading
    const handleWindowLoad = () => controller.complete();
    if (document.readyState !== 'complete') {
      controller.start();
      window.addEventListener('load', handleWindowLoad, { once: true });
    }

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const shouldTrack = shouldTriggerRouteLoader({
        href: anchor.getAttribute('href'),
        target: anchor.getAttribute('target'),
        hasDownload: anchor.hasAttribute('download'),
        metaKey: event.metaKey,
        ctrlKey: event.ctrlKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        button: event.button,
        currentOrigin: window.location.origin,
        currentPathname: window.location.pathname,
      });

      if (shouldTrack) {
        controller.start();
      }
    };

    const handlePopState = () => {
      controller.start();
    };

    document.addEventListener('click', handleClick, true);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('load', handleWindowLoad);
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('popstate', handlePopState);
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Cancel pending delay or dismiss active loader whenever route finishes changing
  useEffect(() => {
    if (lastPathRef.current !== pathname) {
      lastPathRef.current = pathname;
      controllerRef.current?.complete();
    }
  }, [pathname]);

  if (!view.visible) return null;

  return (
    <FlippingBookLoader
      variant="fullscreen"
      label="Turning the page…"
      exiting={view.exiting}
    />
  );
}

