/**
 * Tactile haptic feedback helpers for mobile devices (Android / supporting browsers).
 * Gracefully no-ops on desktop or browsers without Vibration API.
 */

export function triggerHapticBead(enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(14);
  } catch {
    // ignore unsupported vibration errors
  }
}

export function triggerHapticMystery(enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate([22, 48, 28]);
  } catch {
    // ignore
  }
}

export function triggerHapticCompletion(enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate([28, 55, 28, 55, 70]);
  } catch {
    // ignore
  }
}
