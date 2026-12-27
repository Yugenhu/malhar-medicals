import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let rafCallback: ((time: number) => void) | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isLowPerformanceDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2;
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
  return lowCores || lowMemory;
}

export function shouldUseRichAnimations(): boolean {
  return !prefersReducedMotion() && !isLowPerformanceDevice();
}

/**
 * Centralized smooth scrolling controller using Lenis synced with GSAP ScrollTrigger.
 * Cleans up cleanly on unmount or when switching into the enterprise /admin workspace.
 */
export function startSmoothScroll(): () => void {
  if (typeof window === 'undefined' || !shouldUseRichAnimations()) {
    return () => undefined;
  }
  if (lenisInstance) {
    return stopSmoothScroll;
  }

  lenisInstance = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  lenisInstance.on('scroll', ScrollTrigger.update);

  rafCallback = (time: number) => {
    lenisInstance?.raf(time * 1000);
  };
  gsap.ticker.add(rafCallback);
  gsap.ticker.lagSmoothing(0);

  return stopSmoothScroll;
}

export function stopSmoothScroll(): void {
  if (rafCallback) {
    gsap.ticker.remove(rafCallback);
    rafCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

export function registerScrollParallax(
  element: HTMLElement | null,
  distancePx = 28
): () => void {
  if (!element || !shouldUseRichAnimations()) return () => undefined;

  const ctx = gsap.context(() => {
    gsap.fromTo(
      element,
      { y: -distancePx / 2 },
      {
        y: distancePx / 2,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });

  return () => ctx.revert();
}

export { gsap, ScrollTrigger };
