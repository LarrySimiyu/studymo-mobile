/** Format seconds as MM:SS (e.g. 90 → "01:30"). */
export function formatTime(secs: number): string {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/** Pad a number to at least 2 digits (e.g. 5 → "05"). */
export function pad(n: number): string {
  return n.toString().padStart(2, '0');
}
