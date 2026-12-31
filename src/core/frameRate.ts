/**
 * Keeps animations at 24 frames per second or more. While something moves (scrolling, animations, drawings), the
 * time between frames is measured. If the device is too slow, <html> gets the class `calm`: no blur and no moving
 * decoration (see index.css) until the app is opened again.
 */
export const MIN_FPS = 24;
const WINDOW_MS = 700;

/** True if the typical frame took too long. The middle value, so one hiccup while a page loads doesn't count. */
export function isTooSlow(times: number[]): boolean {
  const gaps = times.slice(1).map((time, i) => time - times[i]).sort((a, b) => a - b);
  return gaps.length > 0 && gaps[Math.floor(gaps.length / 2)] > 1000 / MIN_FPS;
}

export const isCalm = () => document.documentElement.classList.contains("calm");

let isMeasuring = false;
let slowInARow = 0;

/** Measures for a moment. Two slow moments in a row switch the calm look on. */
export function measureFrames(): void {
  if (isMeasuring || isCalm() || document.hidden) return;
  isMeasuring = true;
  const times: number[] = [];
  const step = (now: number) => {
    times.push(now);
    if (now - times[0] < WINDOW_MS) return void requestAnimationFrame(step);
    isMeasuring = false;
    if (document.hidden) return; // Browsers pause pages in the background.
    slowInARow = isTooSlow(times) ? slowInARow + 1 : 0;
    if (slowInARow >= 2) document.documentElement.classList.add("calm");
    else if (slowInARow === 1) measureFrames();
  };
  requestAnimationFrame(step);
}

export function watchFrameRate(): void {
  window.addEventListener("scroll", measureFrames, { passive: true });
  document.addEventListener("animationstart", measureFrames);
  document.addEventListener("transitionrun", measureFrames);
}
