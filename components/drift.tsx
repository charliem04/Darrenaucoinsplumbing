"use client";

/**
 * The phone "drift": a horizontal scroller that glides left on its own
 * at a slow, even pace and loops forever. Shared by the card rails
 * (components/Rail) and the service chip row (components/Services), so
 * every moving row on the page moves the same way.
 *
 * ── HOW THE LOOP WORKS ──────────────────────────────────────────────
 * The scroller's items are rendered three times: a visual copy, the
 * real set, another copy (copyProps: aria-hidden; taps forwarded to the
 * real item). The view lives over the middle, real set, with a copy on
 * each side, so a hand can swipe either way. Whenever the view strays
 * more than half a set from the middle — the glide moving on, or a
 * swipe settling — it jumps back by exactly one set's width; the copies
 * are pixel-identical, so the jump can't be seen and the row never
 * runs out in either direction. Components render
 * `{canDrift && copies}{real items}{canDrift && copies}`; anything that
 * must not exist twice for real (a Framer layoutId) reads useDriftCopy()
 * and renders a plain look-alike inside the copies.
 *
 * ── STAYING OUT OF THE WAY ──────────────────────────────────────────
 *   - A touch, wheel, key or focus in the row holds the glide; it
 *     resumes RESUME_MS after the last touch.
 *   - Only while the row is on screen, the tab is visible and no dialog
 *     is open; phones only; never under prefers-reduced-motion.
 *
 * There is deliberately no pause button (the client's call). A hand on
 * the row stops it; reduced motion stops it entirely.
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** Glide speed, px per second: slow enough to read what passes. */
export const DRIFT_SPEED = 24;
/** Quiet time after a touch before the glide picks up again. */
const RESUME_MS = 6000;
const PHONE_QUERY = "(max-width: 767px)";

const CopyContext = createContext(false);
/** True inside the visual copy of a drifting row. */
export const useDriftCopy = () => useContext(CopyContext);

/** Wraps the copy set's content so children can tell they are the copy. */
export function DriftCopyProvider({ children }: { children: ReactNode }) {
  return <CopyContext.Provider value={true}>{children}</CopyContext.Provider>;
}

/**
 * Props for each item of the loop's copy sets. Hidden from assistive tech
 * (one set is announced, not three) but NOT inert: either side of the
 * real set, a copy is often what is on screen, so it has to take taps. A tap on a copy is
 * forwarded to its real counterpart (see useDrift). Copies must contain
 * nothing focusable — render a plain look-alike there (useDriftCopy).
 */
export const copyProps = { "aria-hidden": true, "data-drift-copy": "" } as const;

export function useDrift({
  scroller,
  area,
  count,
  speed = DRIFT_SPEED,
}: {
  /** The overflow-x element that scrolls. */
  scroller: RefObject<HTMLElement>;
  /** The element whose touches should hold the glide (the row and its extras). */
  area: RefObject<HTMLElement>;
  /** How many REAL items the scroller holds (one copy set before them, one after). */
  count: number;
  speed?: number;
}) {
  const [canDrift, setCanDrift] = useState(false);
  const [inView, setInView] = useState(false);
  const [holding, setHolding] = useState(false);
  const resumeTimer = useRef<number>();
  const drifting = canDrift && inView && !holding;

  /** Width of one full set of items (the loop length). */
  const setWidth = useCallback(() => {
    const el = scroller.current;
    if (!el || el.children.length <= count) return 0;
    return (el.children[count] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
  }, [scroller, count]);

  /** Fold a position into the middle band, [w/2, 3w/2): an identical view. */
  const fold = useCallback((x: number, w: number) => {
    while (x >= w * 1.5) x -= w;
    while (x < w * 0.5) x += w;
    return x;
  }, []);

  // The copies go in before the real items too, which pushes them one
  // set to the right: move the view with them, before the first paint.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (canDrift) {
      const w = setWidth();
      if (w) el.scrollLeft += w;
    } else {
      el.scrollLeft = 0;
    }
  }, [canDrift, scroller, setWidth]);

  // A swipe either way never reaches an end: once it settles (or if it
  // runs right up to an edge), fold the view back into the middle band.
  useEffect(() => {
    const el = scroller.current;
    if (!el || !canDrift) return;
    let settle = 0;
    let down = false;
    const refold = () => {
      const w = setWidth();
      if (!w) return;
      const x = fold(el.scrollLeft, w);
      if (Math.abs(x - el.scrollLeft) > 1) el.scrollLeft = x;
    };
    const onScroll = () => {
      window.clearTimeout(settle);
      const edge = el.scrollLeft < 2 || el.scrollLeft > el.scrollWidth - el.clientWidth - 2;
      if (edge) refold();
      else if (!down) settle = window.setTimeout(refold, 140);
    };
    const press = () => {
      down = true;
      window.clearTimeout(settle);
    };
    const release = () => {
      down = false;
      settle = window.setTimeout(refold, 140);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", press, { passive: true });
    el.addEventListener("touchstart", press, { passive: true });
    ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach((ev) => el.addEventListener(ev, release, { passive: true }));
    return () => {
      window.clearTimeout(settle);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", press);
      el.removeEventListener("touchstart", press);
      ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach((ev) => el.removeEventListener(ev, release));
    };
  }, [canDrift, scroller, setWidth, fold]);

  // Phones only, motion allowed, something to loop.
  useEffect(() => {
    const phone = window.matchMedia(PHONE_QUERY);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => setCanDrift(phone.matches && !calm.matches && count > 1);
    check();
    phone.addEventListener("change", check);
    calm.addEventListener("change", check);
    return () => {
      phone.removeEventListener("change", check);
      calm.removeEventListener("change", check);
    };
  }, [count]);

  // On screen?
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [scroller]);

  // A hand on the row holds the glide.
  useEffect(() => {
    const node = area.current;
    if (!node) return;
    // No scroll jump here. Jumping on pointer-down moved the real item
    // under the finger after the browser had already picked the tap's
    // target, so taps after a full lap landed on nothing. Taps on the
    // copy are forwarded instead (below), and the glide re-wraps on its
    // own when it resumes.
    const hold = () => {
      setHolding(true);
      window.clearTimeout(resumeTimer.current);
      resumeTimer.current = window.setTimeout(() => setHolding(false), RESUME_MS);
    };
    const events = ["pointerdown", "touchstart", "wheel", "keydown", "focusin"] as const;
    events.forEach((ev) => node.addEventListener(ev, hold, { passive: true }));
    return () => {
      events.forEach((ev) => node.removeEventListener(ev, hold));
      window.clearTimeout(resumeTimer.current);
    };
  }, [area, scroller, setWidth]);

  // A tap on a copy: shift the view by one set onto the real item
  // (pixel-identical, so nothing moves on screen) and click the real item
  // now under the finger. Works for any depth of nesting — the real
  // counterpart is found by position, and its first button / link / tab
  // is clicked.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      const copy = (e.target as Element | null)?.closest?.("[data-drift-copy]");
      if (!copy || copy.parentElement !== el) return;
      e.preventDefault();
      e.stopPropagation();
      const at = Array.prototype.indexOf.call(el.children, copy);
      const real = el.children[count + (at % count)] as HTMLElement | undefined;
      if (!real) return;
      el.scrollLeft += real.offsetLeft - (copy as HTMLElement).offsetLeft;
      const trigger = real.matches("button, a, [role=tab]")
        ? real
        : real.querySelector<HTMLElement>("button, a, [role=tab]");
      trigger?.click();
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, [scroller, count]);

  // The glide: frame by frame, folding back by one set as it passes the
  // middle band, so it never reaches the end.
  useEffect(() => {
    const el = scroller.current;
    if (!drifting || !el) return;
    let raf = 0;
    let last = 0;
    let x = el.scrollLeft; // float accumulator — scrollLeft rounds
    const step = (t: number) => {
      if (last && !document.hidden && !document.querySelector('[role="dialog"]')) {
        x += speed * (Math.min(t - last, 64) / 1000); // clamp after a stall
        const w = setWidth();
        if (w) x = fold(x, w);
        el.scrollLeft = x;
      } else {
        x = el.scrollLeft; // re-sync after a pause
      }
      last = t;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [drifting, scroller, setWidth, fold, speed]);

  return { canDrift, drifting, setWidth };
}

/**
 * Blurred screen edges for a drifting row: at each border a strip that
 * blurs what passes under it, fading from full blur at the edge to none,
 * tinted to the ground the row sits on. Place inside a `relative`
 * wrapper around the scroller. Never catches a tap.
 */
export function DriftEdges({ tone = "light" }: { tone?: "light" | "dark" }) {
  const tint = tone === "dark" ? "from-navy/70" : "from-ground/80";
  const base =
    "pointer-events-none absolute inset-y-0 w-10 backdrop-blur-[3px] to-transparent";
  return (
    <>
      <span
        aria-hidden="true"
        className={`${base} -left-5 bg-gradient-to-r ${tint} [mask-image:linear-gradient(to_right,black,transparent)] [-webkit-mask-image:linear-gradient(to_right,black,transparent)]`}
      />
      <span
        aria-hidden="true"
        className={`${base} -right-5 bg-gradient-to-l ${tint} [mask-image:linear-gradient(to_left,black,transparent)] [-webkit-mask-image:linear-gradient(to_left,black,transparent)]`}
      />
    </>
  );
}
