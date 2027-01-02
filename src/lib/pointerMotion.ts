/**
 * One pointermove listener for the whole page, no library.
 *
 * Elements opt in with data-motion="tilt", "glow" or "tilt glow". The listener
 * tracks only the element the pointer is inside, writes three CSS custom
 * properties on it, and stops on pointer leave. Tilt is capped at 3 degrees.
 * Nothing is installed on touch devices, and nothing is installed at all when
 * the visitor has asked for reduced motion.
 */
const TILT_MAX_DEGREES = 3;

export function installPointerMotion(): () => void {
  if (typeof window === "undefined") return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  if (window.matchMedia("(hover: none)").matches) return () => {};

  let current: HTMLElement | null = null;
  let frame = 0;
  let lastX = 0;
  let lastY = 0;

  const reset = (el: HTMLElement) => {
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
    el.style.removeProperty("--mx");
    el.style.removeProperty("--my");
  };

  const apply = () => {
    frame = 0;
    const el = current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (lastX - rect.left) / rect.width;
    const py = (lastY - rect.top) / rect.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(2)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(2)}%`);
    if ((el.dataset.motion || "").includes("tilt")) {
      const ry = (px - 0.5) * 2 * TILT_MAX_DEGREES;
      const rx = (0.5 - py) * 2 * TILT_MAX_DEGREES;
      el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    lastX = event.clientX;
    lastY = event.clientY;
    if (!current) return;
    if (!frame) frame = window.requestAnimationFrame(apply);
  };

  const onPointerOver = (event: PointerEvent) => {
    const target = event.target as HTMLElement | null;
    const next = target?.closest<HTMLElement>("[data-motion]") ?? null;
    if (next === current) return;
    if (current) reset(current);
    current = next;
    if (current) apply();
  };

  const onPointerLeave = () => {
    if (current) reset(current);
    current = null;
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerover", onPointerOver, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave);

  return () => {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerover", onPointerOver);
    window.removeEventListener("pointerleave", onPointerLeave);
    if (frame) window.cancelAnimationFrame(frame);
  };
}
