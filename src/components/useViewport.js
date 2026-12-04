import { useEffect, useState } from 'react';

const isTouchPrimary = () => window.matchMedia('(pointer: coarse)').matches;

/** iOS zooms into any field under 16px, so touch devices never go below that. */
export const MIN_FONT = isTouchPrimary() ? 16 : 12;
export const MAX_FONT = 32;

function readLayout() {
  const width = window.innerWidth;
  if (width < 1000) return 'single'; // iPad portrait, phones
  if (width < (isTouchPrimary() ? 1440 : 1280)) return 'split'; // iPad landscape, small laptops
  return 'triple';
}

/** 'single' = one pane at a time, 'split' = side pane + editor, 'triple' = full IDE. */
export function useLayoutMode() {
  const [layout, setLayout] = useState(readLayout);
  useEffect(() => {
    const update = () => setLayout(readLayout());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return layout;
}

/**
 * The on-screen keyboard covers the page without changing 100dvh. Publish the
 * area that is really visible so the shell can shrink to sit above the keyboard.
 */
export function useKeyboardViewport() {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const root = document.documentElement;
    const sync = () => {
      const pinchZoomed = vv.scale > 1.05;
      // Not innerHeight: Safari shrinks that too once it pans to the caret.
      const open = !pinchZoomed && root.clientHeight - vv.height > 120;
      if (open) {
        root.dataset.keyboard = vv.height < 520 ? 'short' : 'open';
        root.style.setProperty('--vv-height', `${vv.height}px`);
        root.style.setProperty('--vv-top', `${vv.offsetTop}px`);
      } else {
        delete root.dataset.keyboard;
        root.style.removeProperty('--vv-height');
        root.style.removeProperty('--vv-top');
      }
    };
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, []);
}

/** A-/A+ scales the whole interface (rem), at half the rate of the code itself. */
export function useInterfaceScale(fontSize) {
  useEffect(() => {
    const rootPx = Math.min(24, Math.max(16, 16 + (fontSize - 16) * 0.5));
    document.documentElement.style.fontSize = `${rootPx}px`;
  }, [fontSize]);
}
