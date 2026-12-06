import Image from "next/image";
import { client } from "@/client.config";
import { framing } from "@/lib/framing";
import { phoneDisplay } from "@/lib/phone";
import { Button } from "./Button";
import { FlowLines } from "./FlowLines";
import type { CSSProperties } from "react";

/** The truck. Rendered in one of two slots depending on width (below). */
function HeroPhoto({ className = "" }: { className?: string }) {
  return (
    <div className={`hero-fade relative ${className}`}>
      {/* A 4px teal frame — a ring (box-shadow), so it adds no layout. */}
      <div className="relative overflow-hidden rounded ring-4 ring-teal-light bg-navy-deep">
        <Image
          alt={client.hero.imageAlt}
          src="/images/hero.webp"
          width={903}
          height={508}
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="block w-full h-auto"
          {...framing("hero")}
        />
      </div>
    </div>
  );
}

/* ── The hero's text pieces ──────────────────────────────────────── */

/** Small spaced caps over the headline, led by a short teal rule. */
function HeroEyebrow() {
  return (
    <p className="flex items-center gap-3 font-display font-semibold uppercase tracking-[0.14em] text-[0.8125rem] md:text-sm text-white/75">
      <span aria-hidden="true" className="h-px w-8 bg-teal-light" />
      {client.hero.eyebrow}
    </p>
  );
}

/** Two lines in condensed caps, like the lettering on the truck door. */
function HeroHeadline() {
  return (
    <h1 className="font-display font-bold uppercase leading-[0.95] tracking-[0.005em] text-balance text-[clamp(2.75rem,5.6vw,4.75rem)]">
      <span className="block">{client.hero.headline}</span>
      <span className="block text-teal-light">{client.hero.headlineAccent}</span>
    </h1>
  );
}

function HeroBody() {
  return (
    <p className="text-[1.0625rem] md:text-[1.1875rem] leading-[1.6] text-white/80 max-w-[44ch] text-pretty">
      {client.hero.body}
    </p>
  );
}

/** The one green on the page means "available". */
function HeroAvailability() {
  return (
    <p className="inline-flex items-center gap-2.5 font-body font-medium text-[0.9375rem] text-white/70">
      <span className="relative flex size-2 shrink-0" aria-hidden="true">
        <span className="ping-soft absolute inset-0 rounded-full bg-green-lift" />
        <span className="relative size-2 rounded-full bg-green-lift" />
      </span>
      {client.hero.availability}
    </p>
  );
}

/**
 * The opening band: what DA does, the number to call, and the truck.
 *
 * Stacked (phones and tablets, below lg): headline, then the truck right
 * under it, then the availability line, the intro and the buttons — the
 * photo anchors the headline instead of trailing after the buttons.
 * lg+: text on the left, the truck beside it.
 *
 * The photo has a slot in each layout and CSS shows one; both point at
 * the same file, so it is downloaded once.
 */
export function Hero() {
  const h = client.hero;
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <FlowLines />
      <div className="relative px-5 md:px-10 lg:px-24 pt-10 pb-14 md:pt-16 md:pb-20">
        <div className="mx-auto max-w-content grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 items-center">
          <div className="flex flex-col">
            {/* Eyebrow and headline, then (stacked only) the truck. */}
            <div className="hero-rise" style={{ "--d": "0.05s" } as CSSProperties}>
              <HeroEyebrow />
            </div>
            <div className="hero-rise mt-4 md:mt-5" style={{ "--d": "0.1s" } as CSSProperties}>
              <HeroHeadline />
            </div>
            <HeroPhoto className="lg:hidden mt-8" />
            <div className="hero-rise mt-6 md:mt-7" style={{ "--d": "0.17s" } as CSSProperties}>
              <HeroBody />
            </div>
            <div className="hero-rise flex flex-wrap gap-3 mt-8" style={{ "--d": "0.24s" } as CSSProperties}>
              <Button variant="primary" call icon>
                {h.primaryCta} <span className="tabular">{phoneDisplay}</span>
              </Button>
              <Button variant="ghost" href="#contact">
                {h.secondaryCta}
              </Button>
            </div>
            <div className="hero-rise mt-5" style={{ "--d": "0.3s" } as CSSProperties}>
              <HeroAvailability />
            </div>
          </div>

          <HeroPhoto className="hidden lg:block" />
        </div>
      </div>
    </section>
  );
}
