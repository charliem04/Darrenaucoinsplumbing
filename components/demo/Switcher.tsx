"use client";

/**
 * The floating "Design options" panel on /demo/. One row per group
 * (nav, hero, animation); the note under each row says what the chosen
 * option is. Collapses to a pill so the page can be judged unobstructed.
 */
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { OPTIONS, useDemo, type Group } from "@/lib/demo";
import { dur, ease } from "@/lib/motion";

const LABELS: Record<Group, string> = { nav: "Nav bar", hero: "Hero", anim: "Animation" };

/** Animation "Ripples": every .press control ripples from where it is pressed. */
function usePressRipples(on: boolean) {
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const down = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".press");
      if (!el || el.closest("[data-demo-switcher]")) return;
      const r = el.getBoundingClientRect();
      const size = Math.hypot(r.width, r.height) * 2;
      const dot = document.createElement("span");
      dot.className = "press-ripple";
      Object.assign(dot.style, { left: `${e.clientX - r.left}px`, top: `${e.clientY - r.top}px`, width: `${size}px`, height: `${size}px` });
      const pos = getComputedStyle(el).position;
      if (pos === "static") el.style.position = "relative";
      el.style.overflow = "hidden";
      el.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [on]);
}

export function Switcher() {
  const { choice, set } = useDemo();
  const [open, setOpen] = useState(true);
  // Phones start with the panel tucked away: it would cover the hero.
  useEffect(() => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  }, []);
  usePressRipples(choice.anim === "c");

  return (
    <div data-demo-switcher className="fixed z-[90] bottom-3 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 sm:w-[23rem] font-body">
      <AnimatePresence initial={false} mode="wait">
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: dur.panel, ease: ease.out }}
            className="rounded-[14px] bg-white text-ink shadow-[0_24px_60px_-20px_rgb(0_10_20/0.55)] ring-1 ring-black/5 overflow-hidden"
          >
            <div className="flex items-center gap-2 px-4 h-12 border-b border-rule">
              <span className="size-2 rounded-full bg-teal" aria-hidden="true" />
              <p className="font-display font-semibold text-[1.0625rem]">Design options</p>
              <span className="text-[0.75rem] text-ink-2">demo only</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-auto h-8 px-3 rounded text-[0.875rem] font-semibold text-ink-2 hover:bg-ground hover:text-ink"
              >
                Hide
              </button>
            </div>

            <div className="flex flex-col gap-4 p-4 max-h-[60vh] overflow-y-auto">
              {(Object.keys(OPTIONS) as Group[]).map((g) => {
                const current = OPTIONS[g].find((o) => o.id === choice[g])!;
                return (
                  <fieldset key={g} className="flex flex-col gap-2">
                    <legend className="font-display font-semibold text-[0.875rem] tracking-[0.04em] text-teal-dark mb-2">
                      {LABELS[g]}
                    </legend>
                    <div className="grid grid-flow-col auto-cols-fr gap-1 rounded-[10px] bg-ground p-1">
                      {OPTIONS[g].map((o) => {
                        const on = o.id === choice[g];
                        return (
                          <button
                            key={o.id}
                            type="button"
                            aria-pressed={on}
                            title={o.name}
                            onClick={() => set(g, o.id as never)}
                            className={`relative h-9 rounded-[8px] text-[0.8125rem] font-semibold transition-colors ${
                              on ? "text-white" : "text-ink-2 hover:text-ink hover:bg-white/70"
                            }`}
                          >
                            {on && (
                              <motion.span
                                layoutId={`demo-pick-${g}`}
                                className="absolute inset-0 rounded-[8px] bg-navy"
                                transition={{ type: "spring", stiffness: 500, damping: 40 }}
                              />
                            )}
                            <span className="relative uppercase">{o.id}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[0.8125rem] leading-snug text-ink-2">
                      <span className="font-semibold text-ink">{current.name}.</span> {current.note}
                    </p>
                  </fieldset>
                );
              })}
            </div>
            <p className="px-4 py-3 border-t border-rule text-[0.75rem] text-ink-2">
              The link in the address bar keeps this combination — copy it to share.
            </p>
          </motion.div>
        ) : (
          <motion.button
            key="pill"
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: dur.panel, ease: ease.out }}
            className="ml-auto flex items-center gap-2 h-11 px-4 rounded-full bg-white text-ink shadow-[0_12px_30px_-12px_rgb(0_10_20/0.6)] ring-1 ring-black/5 font-semibold text-[0.875rem]"
          >
            <span className="size-2 rounded-full bg-teal" aria-hidden="true" />
            Design options
            <span className="text-ink-2 font-medium uppercase tabular">
              {choice.nav}·{choice.hero}·{choice.anim}
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
