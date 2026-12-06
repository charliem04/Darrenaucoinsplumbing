"use client";

/**
 * Hero options for /demo/ (see lib/demo.tsx). "a" is the shipping Hero;
 * b–d use the same copy, photo, call behaviour and load-in motion
 * (hero-rise / hero-fade in globals.css).
 *
 * `--nav-over` is set on the page when the chosen nav floats over the
 * hero (overlay, pill), so each hero pads its top by that much.
 */
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { client } from "@/client.config";
import { framing } from "@/lib/framing";
import { phoneDisplay } from "@/lib/phone";
import { useDemo } from "@/lib/demo";
import { requestService } from "@/lib/requestService";
import { Button } from "../Button";
import { CallLink } from "../CallCard";
import { FlowLines } from "../FlowLines";
import { Hero } from "../Hero";
import { ArrowRight, PhoneIcon } from "../Icons";

const h = client.hero;
const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
const NAV_OVER = "var(--nav-over, 0px)";

function Available({ className = "", short = false }: { className?: string; short?: boolean }) {
  return (
    <p className={`inline-flex items-center gap-2.5 font-body font-medium text-[1rem] text-white/85 ${className}`}>
      <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
        <span className="ping-soft absolute inset-0 rounded-full bg-green-lift" />
        <span className="relative size-2.5 rounded-full bg-green-lift" />
      </span>
      {short ? (
        <>
          <span className="sm:hidden">Available 24/7 for emergencies</span>
          <span className="hidden sm:inline">{client.callCard.body}</span>
        </>
      ) : (
        client.callCard.body
      )}
    </p>
  );
}

function CallAndRequest({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <Button variant="primary" call icon>
        {h.primaryCta} <span className="tabular">{phoneDisplay}</span>
      </Button>
      <Button variant="ghost" href="#contact">
        {h.secondaryCta}
      </Button>
    </div>
  );
}

/* ── a: Current, padded for a floating nav ───────────────────────── */

function HeroCurrent() {
  return (
    <div className="bg-navy" style={{ paddingTop: NAV_OVER }}>
      <Hero />
    </div>
  );
}

/* ── b: Full-bleed truck ─────────────────────────────────────────── */

function HeroFullBleed() {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep text-white">
      {/* Phones: the truck as a banner on top, fading into the navy. */}
      <div className="hero-fade relative lg:absolute lg:inset-0 aspect-[16/10] lg:aspect-auto">
        <Image
          alt={h.imageAlt}
          src="/images/hero.webp"
          fill
          priority
          sizes="100vw"
          className="object-cover"
          {...framing("hero")}
        />
        {/* The fade that carries the text: down on phones, from the left at lg. */}
        <div className="absolute inset-0 bg-gradient-to-b from-navy-deep/30 via-transparent to-navy-deep lg:hidden" />
        <div className="absolute inset-0 hidden lg:block bg-[linear-gradient(90deg,rgb(var(--navy-deep))_0%,rgb(var(--navy-deep)/0.92)_34%,rgb(var(--navy-deep)/0.45)_62%,rgb(var(--navy-deep)/0.1)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-32 hidden lg:block bg-gradient-to-t from-navy-deep/80 to-transparent" />
      </div>

      <div
        className="relative px-5 md:px-10 lg:px-24 -mt-16 lg:mt-0 pb-14 md:pb-20 lg:min-h-[min(82vh,760px)] lg:flex lg:items-end"
        style={{ paddingTop: `calc(${NAV_OVER} + 0px)` }}
      >
        <div className="mx-auto max-w-content w-full lg:pt-32 flex flex-col gap-6 max-w-[40rem] lg:max-w-content">
          <div className="hero-rise" style={d(0.05)}>
            <Available className="rounded-full bg-navy-deep/60 backdrop-blur px-3 py-1.5 -ml-1" />
          </div>
          <div className="hero-rise" style={d(0.12)}>
            <h1 className="font-display font-bold text-d-1 text-balance max-w-[15ch] [text-shadow:0_2px_24px_rgb(0_26_43/0.5)]">
              {h.headline}
            </h1>
          </div>
          <div className="hero-rise" style={d(0.19)}>
            <p className="text-[1.0625rem] md:text-lg leading-relaxed text-white/80 max-w-[50ch] text-pretty">{h.body}</p>
          </div>
          <div className="hero-rise" style={d(0.26)}>
            <CallAndRequest className="pt-2" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── c: Call-first ───────────────────────────────────────────────── */

const CHIPS = ["Emergency", "Sewer work", "Water heaters", "Hydro-jetting", "Excavation", "Gas lines", "Water meter installation"];

function HeroCallFirst() {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <FlowLines />
      <div className="relative px-5 md:px-10 lg:px-24 pb-0" style={{ paddingTop: `calc(${NAV_OVER} + 3rem)` }}>
        <div className="mx-auto max-w-content flex flex-col items-center text-center gap-6">
          <div className="hero-rise" style={d(0.05)}>
            <Available short className="rounded-full border border-white/15 px-4 py-1.5" />
          </div>
          <div className="hero-rise" style={d(0.1)}>
            <h1 className="font-display font-semibold text-d-2 text-balance max-w-[24ch] text-white/90">{h.headline}</h1>
          </div>

          {/* The number IS the hero. */}
          <div className="hero-rise" style={d(0.18)}>
            <CallLink className="press group relative inline-flex items-center gap-3 md:gap-5 rounded px-2 font-display font-bold tabular leading-none text-[clamp(2.5rem,7.5vw,5.25rem)] text-white hover:text-teal-light">
              <span className="grid place-items-center size-[0.8em] rounded-full bg-teal group-hover:bg-teal-dark text-white transition-colors">
                <PhoneIcon className="size-[0.45em]" />
              </span>
              <span className="relative">
                {phoneDisplay}
                <span aria-hidden="true" className="underline-draw absolute left-0 right-0 -bottom-2 h-[4px] rounded-full bg-teal-light" />
              </span>
            </CallLink>
          </div>

          <div className="hero-rise flex flex-col items-center gap-5" style={d(0.26)}>
            <p className="text-[1.0625rem] md:text-lg leading-relaxed text-white/75 max-w-[56ch] text-pretty">{h.body}</p>
            <a href="#contact" className="press group inline-flex items-center gap-2 font-body font-semibold text-teal-light hover:text-white">
              Or {h.secondaryCta.toLowerCase()} online
              <ArrowRight className="size-[18px] transition-transform duration-150 ease-brand group-hover:translate-x-0.5" />
            </a>
          </div>

          <ul className="hero-rise flex flex-wrap justify-center gap-2 max-w-[48rem] pt-2" style={d(0.32)}>
            {CHIPS.map((c) => (
              <li key={c}>
                <a
                  href="#contact"
                  onClick={() => requestService(c)}
                  className="press inline-flex items-center h-9 px-3.5 rounded-full border border-white/20 bg-white/[0.04] hover:border-teal-light hover:bg-teal/20 text-[0.9375rem] font-medium text-white/85 hover:text-white"
                >
                  {c}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* The truck as a wide strip, rising out of the band's floor. */}
        <div className="hero-fade mx-auto max-w-content mt-12 md:mt-16">
          <div className="relative aspect-[16/9] md:aspect-[21/8] overflow-hidden rounded-t-[12px] ring-4 ring-teal-light/80">
            <Image alt={h.imageAlt} src="/images/hero.webp" fill priority sizes="(min-width: 1280px) 80rem, 100vw" className="object-cover" {...framing("hero")} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── d: Triage ───────────────────────────────────────────────────── */

const PROBLEMS: { label: string; hint: string; service: string; urgent?: boolean }[] = [
  { label: "Burst or leaking pipe", hint: "Water where it shouldn't be", service: "Emergency", urgent: true },
  { label: "Sewer backing up", hint: "Slow drains, smells, gurgling", service: "Sewer work", urgent: true },
  { label: "No hot water", hint: "Repair or replace the heater", service: "Water heaters" },
  { label: "Stubborn clog", hint: "Hydro-jet the line clean", service: "Hydro-jetting" },
  { label: "Septic tank", hint: "Pump-outs and service", service: "Septic Solutions" },
  { label: "Something else", hint: "Repairs, gas lines, new builds", service: "Repairs" },
];

function TriageCard() {
  return (
    <div className="rounded-[12px] bg-white text-ink shadow-[0_30px_60px_-30px_rgb(0_10_20/0.8)] overflow-hidden">
      <div className="px-5 md:px-6 pt-5 md:pt-6 pb-4 border-b border-rule">
        <p className="font-display font-bold text-[1.5rem] leading-tight">What&rsquo;s going on?</p>
        <p className="text-ink-2 text-[0.9375rem] mt-1">Pick one and we&rsquo;ll open the request form for it.</p>
      </div>
      <ul>
        {PROBLEMS.map((p) => (
          <li key={p.label} className="border-rule border-b last:border-b-0">
            <a
              href="#contact"
              onClick={() => requestService(p.service)}
              className="group flex items-center gap-3 px-5 md:px-6 py-3 hover:bg-ground transition-colors"
            >
              <span className="flex-1 min-w-0">
                <span className="flex items-center gap-2 font-display font-semibold text-[1.125rem] leading-tight">
                  {p.label}
                  {p.urgent && <span className="rounded-full bg-danger/10 text-danger-ink text-[0.6875rem] font-body font-semibold px-2 py-0.5">Urgent</span>}
                </span>
                <span className="block text-[0.875rem] text-ink-2">{p.hint}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-teal-dark transition-transform duration-150 ease-brand group-hover:translate-x-1" />
            </a>
          </li>
        ))}
      </ul>
      <CallLink className="flex items-center justify-center gap-2 h-14 bg-teal hover:bg-teal-dark text-white font-display font-semibold text-[1.125rem] tabular">
        <PhoneIcon className="size-5" /> Water everywhere? Call {phoneDisplay}
      </CallLink>
    </div>
  );
}

function HeroTriage() {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <FlowLines />
      <div className="relative px-5 md:px-10 lg:px-24 pb-14 md:pb-20" style={{ paddingTop: `calc(${NAV_OVER} + 2.5rem)` }}>
        <div className="mx-auto max-w-content grid gap-10 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-16 items-center">
          <div className="flex flex-col gap-6">
            <div className="hero-rise" style={d(0.05)}>
              <Available />
            </div>
            <div className="hero-rise" style={d(0.1)}>
              <h1 className="font-display font-bold text-d-1 text-balance max-w-[16ch]">{h.headline}</h1>
            </div>
            <div className="hero-rise" style={d(0.17)}>
              <p className="text-[1.0625rem] md:text-lg leading-relaxed text-white/75 max-w-[54ch] text-pretty">{h.body}</p>
            </div>
            {/* The truck, small, as proof rather than the centrepiece. */}
            <div className="hero-rise flex items-center gap-4 pt-1" style={d(0.24)}>
              <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded ring-2 ring-teal-light">
                <Image alt={h.imageAlt} src="/images/hero.webp" fill priority sizes="112px" className="object-cover" {...framing("hero")} />
              </div>
              <p className="text-[0.9375rem] text-white/70 leading-snug max-w-[34ch]">
                Trucks stocked and ready, out of our shop in {client.address.city}.
              </p>
            </div>
          </div>
          <div className="hero-rise" style={d(0.2)}>
            <TriageCard />
          </div>
        </div>
      </div>
    </section>
  );
}

export function DemoHero() {
  const { choice } = useDemo();
  const map: Record<string, ReactNode> = {
    a: <HeroCurrent />,
    b: <HeroFullBleed />,
    c: <HeroCallFirst />,
    d: <HeroTriage />,
  };
  // Keyed so switching replays the load-in.
  return <div key={choice.hero}>{map[choice.hero]}</div>;
}
