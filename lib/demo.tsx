"use client";

/**
 * ── DESIGN OPTIONS (the /demo/ page) ────────────────────────────────
 * A round of alternatives for the nav, the hero and the ambient motion,
 * switchable live on /demo/ so the client can compare them on the real
 * page instead of in mockups.
 *
 * The home page never sets a provider, so every reader of useDemo()
 * there gets DEFAULTS — the site as it ships today. Picking an option
 * here means promoting it in Nav / Hero / FlowLines and deleting the
 * rest, not flipping a switch in production.
 *
 * The choice rides in the URL (?nav=b&hero=c&anim=d) so a combination
 * can be sent as a link.
 * ────────────────────────────────────────────────────────────────────
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const OPTIONS = {
  nav: [
    { id: "a", name: "Current", note: "Navy bar, section links, sliding teal underline." },
    { id: "b", name: "Two-tier", note: "Thin status strip (24/7, address, phone) over a white bar. The strip tucks away on scroll." },
    { id: "c", name: "Overlay", note: "Transparent and tall over the hero; condenses to a solid blurred bar once you scroll." },
    { id: "d", name: "Floating pill", note: "A detached capsule floating over the page, with the call button as its own pill." },
  ],
  hero: [
    { id: "a", name: "Current", note: "Headline and buttons left, framed truck photo right." },
    { id: "b", name: "Full-bleed truck", note: "The truck photo fills the band under a navy fade; the text sits on it." },
    { id: "c", name: "Call-first", note: "Centred: the phone number is the headline-sized focal point, service chips under it, the truck as a wide strip." },
    { id: "d", name: "Triage", note: "A “What’s going on?” card: tap a problem and the request form opens with that service already picked." },
  ],
  anim: [
    { id: "a", name: "Currents", note: "Current: slow flow lines in the navy bands; the gutter pipe fills as you scroll." },
    { id: "b", name: "Pipe network", note: "Faint pipe runs with elbows and valves in the navy bands, water pulsing through them. Gutter pipe carries moving water." },
    { id: "c", name: "Ripples", note: "Drop-on-water rings in the navy bands; every button ripples where you press it." },
    { id: "d", name: "Bubbles", note: "Small air bubbles rising slowly through the navy bands." },
    { id: "e", name: "Still", note: "No ambient motion and no gutter pipe — a baseline to compare against." },
  ],
} as const;

export type Group = keyof typeof OPTIONS;
export type Choice = { [G in Group]: (typeof OPTIONS)[G][number]["id"] };

/** The site as it ships. */
export const DEFAULTS: Choice = { nav: "a", hero: "a", anim: "a" };

type Ctx = { choice: Choice; set: <G extends Group>(g: G, id: Choice[G]) => void; demo: boolean };

const DemoContext = createContext<Ctx>({ choice: DEFAULTS, set: () => {}, demo: false });

export function useDemo() {
  return useContext(DemoContext);
}

function isOption<G extends Group>(g: G, v: string | null): v is Choice[G] {
  return !!v && OPTIONS[g].some((o) => o.id === v);
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<Choice>(DEFAULTS);

  // Read the combination from the URL once on load.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const next = { ...DEFAULTS };
    (Object.keys(OPTIONS) as Group[]).forEach((g) => {
      const v = q.get(g);
      if (isOption(g, v)) (next as Record<Group, string>)[g] = v;
    });
    setChoice(next);
  }, []);

  const set: Ctx["set"] = (g, id) => {
    setChoice((c) => {
      const next = { ...c, [g]: id };
      const q = new URLSearchParams(window.location.search);
      (Object.keys(next) as Group[]).forEach((k) => q.set(k, next[k]));
      window.history.replaceState(null, "", `${window.location.pathname}?${q}${window.location.hash}`);
      return next;
    });
  };

  return <DemoContext.Provider value={{ choice, set, demo: true }}>{children}</DemoContext.Provider>;
}
