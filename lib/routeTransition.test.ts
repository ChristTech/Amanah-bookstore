import test from 'node:test';
import assert from 'node:assert/strict';
import {
  shouldTriggerRouteLoader,
  createDelayedLoaderController,
  type AnchorClickContext,
  type LoaderTimers,
  type LoaderViewState,
} from './routeTransition';

const baseCtx: AnchorClickContext = {
  href: '/books',
  target: null,
  hasDownload: false,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  button: 0,
  currentOrigin: 'http://localhost:3000',
  currentPathname: '/',
};

function createFakeClock() {
  let currentTime = 0;
  let nextId = 1;
  const tasks = new Map<number, { runAt: number; fn: () => void }>();

  const timers: LoaderTimers = {
    now: () => currentTime,
    setTimeout: (fn, ms) => {
      const id = nextId++;
      tasks.set(id, { runAt: currentTime + ms, fn });
      return id;
    },
    clearTimeout: (id) => {
      tasks.delete(id);
    },
  };

  const advance = (ms: number) => {
    const target = currentTime + ms;
    while (true) {
      let nextEntry: [number, { runAt: number; fn: () => void }] | null = null;
      for (const entry of tasks.entries()) {
        if (entry[1].runAt <= target) {
          if (!nextEntry || entry[1].runAt < nextEntry[1].runAt) {
            nextEntry = entry;
          }
        }
      }
      if (!nextEntry) break;
      const [id, task] = nextEntry;
      tasks.delete(id);
      currentTime = task.runAt;
      task.fn();
    }
    currentTime = target;
  };

  return { timers, advance };
}

void test('triggers loader for normal internal route navigation', () => {
  assert.equal(shouldTriggerRouteLoader(baseCtx), true);
  assert.equal(
    shouldTriggerRouteLoader({ ...baseCtx, href: '/books/book-one', currentPathname: '/books' }),
    true
  );
  assert.equal(
    shouldTriggerRouteLoader({ ...baseCtx, href: '/#contact', currentPathname: '/books' }),
    true
  );
});

void test('ignores same-page links, hash anchors, external URLs, downloads, and modified clicks', () => {
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, href: '/' }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, href: '/#contact' }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, href: '#contact' }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, href: 'https://paystack.shop/pay/abc' }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, href: 'mailto:hello@example.com' }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, target: '_blank' }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, hasDownload: true }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, metaKey: true }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, ctrlKey: true }), false);
  assert.equal(shouldTriggerRouteLoader({ ...baseCtx, button: 1 }), false);
});

void test('fast navigation completing before delay threshold never shows the loader', () => {
  const clock = createFakeClock();
  const transitions: LoaderViewState[] = [];
  const controller = createDelayedLoaderController({
    delayMs: 400,
    minVisibleMs: 360,
    exitFadeMs: 220,
    timers: clock.timers,
    onChange: (state) => transitions.push(state),
  });

  controller.start();
  clock.advance(150);
  controller.complete();
  clock.advance(1000);

  assert.deepEqual(transitions, []);
  assert.deepEqual(controller.getState(), { visible: false, exiting: false });
});

void test('slow navigation reveals the loader after delay threshold and fades out smoothly', () => {
  const clock = createFakeClock();
  const transitions: LoaderViewState[] = [];
  const controller = createDelayedLoaderController({
    delayMs: 400,
    minVisibleMs: 360,
    exitFadeMs: 220,
    timers: clock.timers,
    onChange: (state) => transitions.push(state),
  });

  controller.start();
  clock.advance(399);
  assert.deepEqual(controller.getState(), { visible: false, exiting: false });

  // At 400ms, loading is taking too long -> reveal loader
  clock.advance(1);
  assert.deepEqual(controller.getState(), { visible: true, exiting: false });

  // Navigation finishes shortly after reveal -> respects minVisibleMs before exiting
  clock.advance(100);
  controller.complete();
  clock.advance(259);
  assert.deepEqual(controller.getState(), { visible: true, exiting: false });

  clock.advance(1);
  assert.deepEqual(controller.getState(), { visible: true, exiting: true });

  clock.advance(220);
  assert.deepEqual(controller.getState(), { visible: false, exiting: false });
  assert.deepEqual(transitions, [
    { visible: true, exiting: false },
    { visible: true, exiting: true },
    { visible: false, exiting: false },
  ]);
});

void test('safety timeout auto-dismisses stalled slow loads', () => {
  const clock = createFakeClock();
  const controller = createDelayedLoaderController({
    delayMs: 400,
    minVisibleMs: 360,
    exitFadeMs: 220,
    safetyTimeoutMs: 2000,
    timers: clock.timers,
    onChange: () => {},
  });

  controller.start();
  clock.advance(400);
  assert.deepEqual(controller.getState(), { visible: true, exiting: false });

  // After safetyTimeoutMs without complete(), it exits and hides cleanly
  clock.advance(2000);
  assert.deepEqual(controller.getState(), { visible: true, exiting: true });

  clock.advance(220);
  assert.deepEqual(controller.getState(), { visible: false, exiting: false });
});

