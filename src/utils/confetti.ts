import confetti from 'canvas-confetti';

export function triggerRoyalConfetti(intensity: 'standard' | 'grand' = 'standard') {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) return;

  const colors = ['#1E3A8A', '#2563EB', '#D97706', '#F59E0B', '#FFFFFF'];

  if (intensity === 'standard') {
    confetti({
      particleCount: 70,
      spread: 68,
      origin: { y: 0.65 },
      colors,
    });
    return;
  }

  // Grand multi-burst celebration for lesson completion & achievements
  const duration = 2000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.65 },
      colors,
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.65 },
      colors,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}
