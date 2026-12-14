export interface AnchorClickContext {
  href: string | null;
  target: string | null;
  hasDownload: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  button: number;
  currentOrigin: string;
  currentPathname: string;
}

/**
 * Pure predicate deciding whether a link click triggers an in-app route change
 * that should display the flipping-book screen loader.
 */
export function shouldTriggerRouteLoader(ctx: AnchorClickContext): boolean {
  if (ctx.button !== 0) return false;
  if (ctx.metaKey || ctx.ctrlKey || ctx.shiftKey || ctx.altKey) return false;
  if (ctx.hasDownload) return false;
  if (ctx.target && ctx.target !== '_self') return false;

  const rawHref = (ctx.href || '').trim();
  if (!rawHref || rawHref.startsWith('#')) return false;
  if (/^(mailto:|tel:|javascript:)/i.test(rawHref)) return false;

  try {
    const resolved = new URL(rawHref, `${ctx.currentOrigin}${ctx.currentPathname}`);
    if (resolved.origin !== ctx.currentOrigin) return false;
    // Ignore same-page hash navigation (e.g., clicking /#contact while already on /)
    if (resolved.pathname === ctx.currentPathname) return false;
    return true;
  } catch {
    return false;
  }
}

export const SLOW_LOAD_DELAY_MS = 400;
export const MIN_VISIBLE_MS = 360;
export const EXIT_FADE_MS = 220;
export const SAFETY_TIMEOUT_MS = 6000;

export interface LoaderViewState {
  visible: boolean;
  exiting: boolean;
}

export interface LoaderTimers {
  now: () => number;
  setTimeout: (fn: () => void, ms: number) => number;
  clearTimeout: (id: number) => void;
}

export interface DelayedLoaderOptions {
  delayMs?: number;
  minVisibleMs?: number;
  exitFadeMs?: number;
  safetyTimeoutMs?: number;
  timers?: LoaderTimers;
  onChange: (state: LoaderViewState) => void;
}

export interface DelayedLoaderController {
  start: () => void;
  complete: () => void;
  dispose: () => void;
  getState: () => LoaderViewState;
}

const browserTimers: LoaderTimers = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeout: (id) => window.clearTimeout(id),
};

/**
 * Pure state machine that suppresses the screen loader for fast loads/clicks
 * and only reveals it if loading stays pending past `delayMs`.
 */
export function createDelayedLoaderController(
  options: DelayedLoaderOptions
): DelayedLoaderController {
  const delayMs = options.delayMs ?? SLOW_LOAD_DELAY_MS;
  const minVisibleMs = options.minVisibleMs ?? MIN_VISIBLE_MS;
  const exitFadeMs = options.exitFadeMs ?? EXIT_FADE_MS;
  const safetyTimeoutMs = options.safetyTimeoutMs ?? SAFETY_TIMEOUT_MS;
  const timers = options.timers ?? browserTimers;

  let phase: 'idle' | 'pending' | 'visible' | 'exiting' = 'idle';
  let shownAt = 0;
  let state: LoaderViewState = { visible: false, exiting: false };

  let delayTimer: number | null = null;
  let fadeTimer: number | null = null;
  let hideTimer: number | null = null;
  let safetyTimer: number | null = null;

  const clearAllTimers = () => {
    if (delayTimer !== null) {
      timers.clearTimeout(delayTimer);
      delayTimer = null;
    }
    if (fadeTimer !== null) {
      timers.clearTimeout(fadeTimer);
      fadeTimer = null;
    }
    if (hideTimer !== null) {
      timers.clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (safetyTimer !== null) {
      timers.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
  };

  const emit = (visible: boolean, exiting: boolean) => {
    if (state.visible === visible && state.exiting === exiting) return;
    state = { visible, exiting };
    options.onChange(state);
  };

  const beginExit = () => {
    phase = 'exiting';
    emit(true, true);
    hideTimer = timers.setTimeout(() => {
      hideTimer = null;
      phase = 'idle';
      emit(false, false);
    }, exitFadeMs);
  };

  const complete = () => {
    if (phase === 'idle' || phase === 'exiting') return;

    if (phase === 'pending') {
      clearAllTimers();
      phase = 'idle';
      emit(false, false);
      return;
    }

    clearAllTimers();
    const elapsed = timers.now() - shownAt;
    const remaining = Math.max(0, minVisibleMs - elapsed);
    if (remaining === 0) {
      beginExit();
    } else {
      fadeTimer = timers.setTimeout(() => {
        fadeTimer = null;
        beginExit();
      }, remaining);
    }
  };

  const start = () => {
    if (phase === 'visible') {
      if (safetyTimer !== null) {
        timers.clearTimeout(safetyTimer);
      }
      safetyTimer = timers.setTimeout(() => {
        safetyTimer = null;
        complete();
      }, safetyTimeoutMs);
      return;
    }

    clearAllTimers();
    phase = 'pending';
    emit(false, false);

    delayTimer = timers.setTimeout(() => {
      delayTimer = null;
      if (phase !== 'pending') return;
      phase = 'visible';
      shownAt = timers.now();
      emit(true, false);

      safetyTimer = timers.setTimeout(() => {
        safetyTimer = null;
        complete();
      }, safetyTimeoutMs);
    }, delayMs);
  };

  const dispose = () => {
    clearAllTimers();
  };

  return {
    start,
    complete,
    dispose,
    getState: () => state,
  };
}

