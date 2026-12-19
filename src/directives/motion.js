// Motion helpers for the nova theme. Everything here is skipped when the
// visitor prefers reduced motion, and pointer effects only run on devices
// with a real hover (mouse/trackpad), never on touch.

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * v-tilt: sets --rx/--ry (tilt degrees) and --mx/--my (pointer position in %)
 * on the element while the pointer moves over it. CSS decides what to do
 * with them. Value = max tilt in degrees (default 6, 0 = spotlight only).
 */
export const tilt = {
  mounted(el, binding) {
    if (reduced() || !canHover()) return;
    const max = binding.value ?? 6;
    let frame = 0;
    const move = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        el.style.setProperty("--ry", `${((x - 0.5) * max * 2).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${((0.5 - y) * max * 2).toFixed(2)}deg`);
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el._tilt = { move, leave };
  },
  unmounted(el) {
    if (!el._tilt) return;
    el.removeEventListener("pointermove", el._tilt.move);
    el.removeEventListener("pointerleave", el._tilt.leave);
  },
};

/**
 * v-parallax: sets --p on the element, from -1 (element below the viewport)
 * through 0 (centered) to 1 (above). One shared scroll listener for all.
 */
const tracked = new Set();
let ticking = false;
const update = () => {
  ticking = false;
  const vh = window.innerHeight;
  for (const el of tracked) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    const center = r.top + r.height / 2;
    const p = Math.max(-1, Math.min(1, (vh / 2 - center) / (vh / 2 + r.height / 2)));
    el.style.setProperty("--p", p.toFixed(3));
  }
};
const onScroll = () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
};

export const parallax = {
  mounted(el) {
    if (reduced()) return;
    if (tracked.size === 0) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }
    tracked.add(el);
    onScroll();
  },
  unmounted(el) {
    tracked.delete(el);
    if (tracked.size === 0) {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    }
  },
};
