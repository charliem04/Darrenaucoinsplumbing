"use client";

/**
 * "What we handle" — the core services widget, and below it the
 * specialty services (components/SpecialtyServices).
 *
 * The widget is teal-led on the light ground: the service list is
 * white, and the selected service is a solid teal tab that slides
 * between items and opens into the teal detail panel beside it (with
 * the same slow currents as the navy bands) — one colour, so the
 * selection reads as a door into the panel. The photo is shown as it
 * is, with no tint over it.
 *
 * md+: list + panel (the photo a banner over the copy at md, beside it
 * from lg). Phones: a chip row + one card (ServicesPhone).
 */
import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import { client } from "@/client.config";
import { serviceTabs } from "@/content/services";
import type { ServiceTab } from "@/content/types";
import { framing } from "@/lib/framing";
import { copyProps, DriftEdges, useDrift } from "./drift";
import { FlowLines } from "./FlowLines";
import { ArrowRight, DropIcon } from "./Icons";
import { RequestButton } from "./RequestButton";
import { Section } from "./Section";
import { SectionHead } from "./SectionHead";
import { SpecialtyServices } from "./SpecialtyServices";

const s = client.services;

/** Tab keys have spaces ("Sewer work"); an id can't, or ARIA reads it as two ids. */
const slug = (key: string) => key.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const tabId = (tab: ServiceTab) => `service-tab-${slug(tab.key)}`;
const panelId = (tab: ServiceTab) => `service-panel-${slug(tab.key)}`;

function Photo({ tab, sizes }: { tab: ServiceTab; sizes: string }) {
  return (
    <Image
      alt={tab.photo.alt}
      src={tab.photo.src}
      fill
      sizes={sizes}
      className="object-cover"
      {...framing(`service:${tab.key}`)}
    />
  );
}

/*
 * Switching services is a crossfade, not a swap: every service's photo
 * and copy are on the page at once, stacked in the same place, and only
 * the chosen one is shown. So the old one never has to leave before the
 * new one arrives, the box never changes height (it is as tall as the
 * longest service), and no photo has to load on a click.
 */

/**
 * The ones not chosen: out of the tab order and the accessibility tree.
 * `inert` as an empty string: React 18 drops a boolean `true` for it
 * (React 19 takes the boolean the types describe).
 */
const offProps = { inert: "", "aria-hidden": true } as unknown as HTMLAttributes<HTMLElement>;

/** A photo layer: a slow crossfade, both briefly visible. */
const photoLayer = (on: boolean) =>
  `absolute inset-0 transition-opacity duration-500 ease-brand ${on ? "opacity-100" : "opacity-0"}`;

/** A copy layer: the old one leaves fast, the new one settles in just after. */
const copyLayer = (on: boolean) =>
  `[grid-area:1/1] transition-[opacity,transform] ease-brand motion-reduce:transform-none ${
    on ? "opacity-100 translate-y-0 duration-[380ms] delay-[110ms]" : "pointer-events-none opacity-0 translate-y-1.5 duration-150"
  }`;

/** Every service's photo, stacked; the chosen one shows. */
function PhotoStack({ activeKey, sizes }: { activeKey: string; sizes: string }) {
  return (
    <>
      {serviceTabs.map((tab) => {
        const on = tab.key === activeKey;
        return (
          <div key={tab.key} className={photoLayer(on)} aria-hidden={!on}>
            <Photo tab={tab} sizes={sizes} />
          </div>
        );
      })}
    </>
  );
}

/**
 * Phones: a row of service chips that drifts sideways on its own (and
 * can be swiped), and one card below for the chosen service — the photo, then a teal panel with the
 * copy and the button. One thing on screen at a time, the same
 * list-then-detail idea as the desktop widget, at a phone's scale.
 */
function ServicesPhone({
  activeKey,
  setActiveKey,
  active,
}: {
  activeKey: string;
  setActiveKey: (k: string) => void;
  active: ServiceTab;
}) {
  const chips = useRef<HTMLDivElement>(null);
  const chipArea = useRef<HTMLDivElement>(null);
  // The chip row drifts like the card rails: a slow, steady, looping
  // glide with blurred edges (components/drift). A tap holds it.
  const { canDrift } = useDrift({ scroller: chips, area: chipArea, count: serviceTabs.length });

  // Keep the chosen chip in view inside the chip row (row only — never
  // scrolls the page), with a smooth glide. While the row loops each chip
  // exists three times — the real one (data-key) and a copy either side
  // (data-copy-key) — so glide to whichever is nearest: the row never
  // rewinds across a lap to reach it. The loop folds the view back into
  // the middle, unseen, once it settles (components/drift).
  useEffect(() => {
    const row = chips.current;
    if (!row) return;
    const k = CSS.escape(activeKey);
    const found = row.querySelectorAll<HTMLElement>(`[data-key="${k}"], [data-copy-key="${k}"]`);
    if (!found.length) return;
    const max = row.scrollWidth - row.clientWidth;
    const now = row.scrollLeft;
    let best = 0;
    let bestGap = Infinity;
    found.forEach((chip) => {
      const t = Math.min(max, Math.max(0, chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2));
      if (Math.abs(t - now) < bestGap) {
        best = t;
        bestGap = Math.abs(t - now);
      }
    });
    row.scrollTo({ left: best, behavior: "smooth" });
  }, [activeKey]);

  const copyChips = (side: "before" | "after") =>
    serviceTabs.map((tab) => (
      <span
        key={`${side}-${tab.key}`}
        {...copyProps}
        data-copy-key={tab.key}
        className={`${chipCls(tab.key === activeKey)} inline-flex items-center`}
      >
        {tab.label}
      </span>
    ));

  const chipCls = (on: boolean) =>
    `press h-10 shrink-0 whitespace-nowrap rounded-full border px-4 font-display font-semibold text-[0.9375rem] transition-colors duration-150 ${
      on ? "border-teal bg-teal text-white" : "border-rule bg-white text-ink active:bg-teal/10"
    }`;

  return (
    <div className="md:hidden flex min-w-0 flex-col gap-4">
      <div ref={chipArea} className="relative">
        <div
          ref={chips}
          role="tablist"
          aria-label={s.heading}
          className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1"
        >
          {/* The loop's visual copies, one set either side of the real chips:
              hidden from assistive tech; a tap selects the real chip. */}
          {canDrift && copyChips("before")}
          {serviceTabs.map((tab) => {
            const on = tab.key === activeKey;
            return (
              <button
                key={tab.key}
                data-key={tab.key}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="service-card"
                onClick={() => setActiveKey(tab.key)}
                className={chipCls(on)}
              >
                {tab.label}
              </button>
            );
          })}
          {canDrift && copyChips("after")}
        </div>
        {canDrift && <DriftEdges />}
      </div>

      <div id="service-card" role="tabpanel" className="overflow-hidden rounded border border-teal/40 bg-teal">
        <div className="relative overflow-hidden aspect-[16/10] bg-teal-dark">
          <PhotoStack activeKey={active.key} sizes="calc(100vw - 40px)" />
        </div>
        <div className="grid text-white">
          {serviceTabs.map((tab) => {
            const on = tab.key === active.key;
            return (
              <div key={tab.key} className={`${copyLayer(on)} flex flex-col gap-3 p-5`} {...(on ? {} : offProps)}>
                <p className="inline-flex items-center gap-2 font-display font-semibold text-[0.875rem] tracking-[0.04em]">
                  <DropIcon className="size-4" />
                  {tab.tagline}
                </p>
                <h3 className="font-display font-semibold text-[1.375rem] leading-tight">{tab.title}</h3>
                <p className="text-[1rem] leading-relaxed">{tab.description}</p>
                <div className="pt-2 mt-auto">
                  <RequestButton service={tab.key} onTeal className="w-full justify-center" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Services() {
  const [activeKey, setActiveKey] = useState(serviceTabs[0].key);
  const active = serviceTabs.find((t) => t.key === activeKey) ?? serviceTabs[0];
  // No preloading needed: every service photo is already on the page
  // (stacked, see PhotoStack), so a click never waits on a download.

  return (
    <Section id="services" ground="ground" labelledBy="services-h">
      <div className="flex flex-col gap-10 md:gap-14">
        <SectionHead id="services-h" label={s.label} heading={s.heading} lede={s.lede} />

        {/* ── md+: white list + teal panel ──────────────────── */}
        <div className="hidden md:grid grid-cols-[14rem_1fr] lg:grid-cols-[17rem_1fr] rounded overflow-hidden border border-teal/40 bg-white">
          <div className="relative border-r border-rule bg-white p-3 lg:p-4">
            <p className="px-3 pt-2 pb-3 font-display font-semibold text-[0.875rem] tracking-[0.06em] text-ink-2">
              {serviceTabs.length} {s.railLabel}
            </p>
            <div role="tablist" aria-orientation="vertical" aria-label={s.heading} className="relative flex flex-col gap-0.5">
              {serviceTabs.map((tab) => {
                const on = tab.key === activeKey;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    id={tabId(tab)}
                    aria-selected={on}
                    aria-controls={panelId(tab)}
                    onClick={() => setActiveKey(tab.key)}
                    className={`press relative flex items-center justify-between gap-2 text-left h-12 px-3 rounded font-display font-semibold text-[1.0625rem] transition-colors duration-150 ${
                      on ? "text-white" : "text-ink hover:bg-teal/[0.08] hover:text-teal-dark active:bg-teal/[0.14]"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="service-tab"
                        aria-hidden="true"
                        className="absolute inset-0 rounded bg-teal"
                        transition={{ type: "spring", stiffness: 480, damping: 40 }}
                      />
                    )}
                    <span className="relative">{tab.label}</span>
                    <ArrowRight
                      className={`relative size-4 shrink-0 transition-[opacity,transform] duration-200 ease-brand ${
                        on ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-1"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative isolate overflow-hidden grid lg:grid-cols-[1fr_minmax(0,21rem)] lg:min-h-[27rem] bg-teal text-white">
            <FlowLines />
            {/* The photo: a banner over the copy at md, its own column from lg. */}
            <div className="relative overflow-hidden order-first lg:order-last aspect-[16/7] lg:aspect-auto bg-teal-dark">
              <PhotoStack activeKey={active.key} sizes="(min-width: 1024px) 21rem, calc(100vw - 18rem)" />
            </div>
            {/*
              Every service's panel, stacked in one cell. The ones not
              chosen are inert, but their copy stays in the page's HTML,
              where search engines read it.
            */}
            <div className="relative grid">
              {serviceTabs.map((tab) => {
                const on = tab.key === active.key;
                return (
                  <div
                    key={tab.key}
                    id={panelId(tab)}
                    role="tabpanel"
                    aria-labelledby={tabId(tab)}
                    className={`${copyLayer(on)} flex flex-col gap-4 p-7 lg:p-10 justify-center`}
                    {...(on ? {} : offProps)}
                  >
                    {/* All text is full white: white on #0b8483 is 4.56:1, and any tint drops it under AA. */}
                    <p className="inline-flex items-center gap-2 font-display font-semibold text-[0.9375rem] tracking-[0.04em] text-white">
                      <DropIcon className="size-4" />
                      {tab.tagline}
                    </p>
                    <h3 className="font-display font-semibold text-d-3 text-white text-balance">{tab.title}</h3>
                    <p className="text-[1.0625rem] leading-relaxed text-white max-w-[52ch]">{tab.description}</p>
                    <div className="pt-3">
                      <RequestButton service={tab.key} onTeal />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <ServicesPhone activeKey={activeKey} setActiveKey={setActiveKey} active={active} />

        <SpecialtyServices />
      </div>
    </Section>
  );
}
