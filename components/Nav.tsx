"use client";

/**
 * The sticky nav, in two tiers.
 *
 *   strip    a thin navy status line — 24/7, the shop address and hours,
 *            the phone number: what a plumber's van door says. It tucks
 *            away once the page scrolls, leaving only the bar.
 *   bar      white: logo + name, section links (lg+), Request service
 *            (md+), and the menu button below lg (60px, 72px at md+).
 *
 * The phone number is printed in the strip, not hidden behind a "Call"
 * label: for a plumber it is the most useful thing at the top of the
 * page. A teal pipe runs along the bar's bottom edge, and the current
 * section is marked by a coupling that slides along it (lg+).
 *
 * `base` is "" on the home page and "/" elsewhere so links still work
 * from /privacy/ and the 404.
 */
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type RefObject } from "react";
import { client } from "@/client.config";
import { phoneDisplay } from "@/lib/phone";
import { dur, ease } from "@/lib/motion";
import { CallLink } from "./CallCard";
import { MenuIcon, PhoneIcon, PinIcon } from "./Icons";

const n = client.nav;
const LINKS = [
  { id: "services", label: n.services },
  { id: "about", label: n.about },
  { id: "testimonials", label: n.testimonials },
  { id: "faq", label: n.faq },
  { id: "contact", label: n.contact },
];

/** Which section is under the nav. Home page only. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const els = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      // A thin band just under the nav: whichever section crosses it is current.
      { rootMargin: "-80px 0px -75% 0px" }
    );
    els.forEach((el) => io.observe(el));
    const onTop = () => window.scrollY < 200 && setActive(null);
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [enabled]);
  return active;
}

/** Past `y` px of scroll. */
function useScrolled(y: number) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const on = () => setPast(window.scrollY > y);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [y]);
  return past;
}

/** The pipe along the bar's bottom edge: half on the bar, half over the page. */
function PipeLine() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-1/2 z-10 h-[3px] bg-teal/70"
    />
  );
}

const SLIDE = { type: "spring", stiffness: 420, damping: 42 } as const;

/**
 * The current-section marker: a coupling sleeve on the pipe. One element,
 * moved to the current link, so it has somewhere to be when no section
 * is current: off the left edge of the page. The first section brings
 * it travelling in along the pipe; back at the top it slides out again.
 */
function Coupling({ navRef, active }: { navRef: RefObject<HTMLElement>; active: string | null }) {
  const reduce = useReducedMotion();
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  const [rest, setRest] = useState(-200);

  useEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      if (!nav) return;
      setRest(-nav.getBoundingClientRect().left - 60);
      const link = active ? nav.querySelector<HTMLElement>(`a[data-link="${active}"]`) : null;
      setBox(link ? { x: link.offsetLeft + 8, w: link.offsetWidth - 16 } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, navRef]);

  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute left-0 -bottom-[5px] z-20 h-[10px] rounded-[3px] bg-teal shadow-[inset_0_2px_0_rgb(255_255_255/0.3)]"
      initial={false}
      animate={box ? { x: box.x, width: box.w } : { x: rest, width: 40 }}
      transition={reduce ? { duration: 0 } : SLIDE}
    />
  );
}

export function Nav({ base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(base === "");
  // Shadow only (no layout): on once the strip is gone and the bar is pinned.
  const scrolled = useScrolled(36);
  const linksRef = useRef<HTMLElement>(null);
  const close = () => setOpen(false);
  const a = client.address;

  return (
    // Sticks at -36px, the strip's height: the strip scrolls off with the
    // page and the bar stays pinned. Not collapsed in JS on purpose: the
    // header takes up space in the page, so shrinking it moved the
    // content, scroll anchoring moved scrollY back over the threshold, and
    // the strip flickered open and shut when the page came to rest near it.
    <header className="sticky -top-9 z-50 w-full">
      {/* The status strip, h-9 (36px) at every width; keep in step with -top-9. */}
      <div className="bg-navy-deep text-white">
        <div>
          <div className="px-5 md:px-10 lg:px-24">
            <div className="mx-auto max-w-content flex items-center gap-5 h-9 text-[0.8125rem] font-body font-medium">
              {/* The one green on the page means "available". */}
              <span className="inline-flex items-center gap-2 text-white/85">
                <span className="relative flex size-2 shrink-0" aria-hidden="true">
                  <span className="ping-soft absolute inset-0 rounded-full bg-green-lift" />
                  <span className="relative size-2 rounded-full bg-green-lift" />
                </span>
                <span className="md:hidden">{n.shortAvailable}</span>
                <span className="hidden md:inline">{client.callCard.body}</span>
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-white/60">
                <PinIcon className="size-4" />
                {a.street}, {a.city}, {a.region}
              </span>
              <span className="hidden lg:inline text-white/60">{n.shopHours}</span>
              <CallLink className="ml-auto inline-flex items-center gap-1.5 font-semibold text-white hover:text-teal-light tabular">
                <PhoneIcon className="size-4 text-teal-light" />
                {phoneDisplay}
              </CallLink>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`relative bg-white text-ink border-b border-rule transition-shadow duration-300 ${
          scrolled ? "shadow-[0_6px_24px_-12px_rgb(0_26_43/0.35)]" : ""
        }`}
      >
        <PipeLine />
        <div className="px-5 md:px-10 lg:px-24">
          <div className="mx-auto max-w-content flex items-center gap-3 md:gap-4 h-[60px] md:h-[72px]">
            <a
              href={`${base}#top`}
              className="press flex items-center gap-2.5 md:gap-3 min-w-0 rounded"
              aria-label={`${client.businessName} — home`}
            >
              <span className="relative shrink-0 h-8 w-[53px] md:h-11 md:w-[73px] overflow-hidden rounded-[4px] bg-white">
                <Image src="/images/logo-nav.webp" alt="" fill priority sizes="73px" className="object-contain p-0.5" />
              </span>
              <span className="font-display font-semibold text-ink leading-tight truncate text-[1rem] min-[380px]:text-[1.0625rem] md:text-[1.375rem]">
                {client.businessName}
              </span>
            </a>

            <div className="ml-auto self-stretch flex items-center gap-2">
              {/* lg+: section links, full bar height so the marker can sit on the bar's edge */}
              <nav ref={linksRef} aria-label="Main" className="relative hidden lg:flex self-stretch items-stretch gap-1">
                {LINKS.map((l) => (
                  <a
                    key={l.id}
                    data-link={l.id}
                    href={`${base}#${l.id}`}
                    aria-current={active === l.id ? "location" : undefined}
                    className={`press relative flex items-center px-3 font-body font-medium text-[0.9375rem] transition-colors ${
                      active === l.id ? "text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {l.label}
                  </a>
                ))}
                {/* The current-section marker: a coupling riding the pipe. */}
                <Coupling navRef={linksRef} active={active} />
              </nav>
              <a
                href={`${base}#contact`}
                className="press hidden md:inline-flex items-center h-10 px-4 ml-2 rounded whitespace-nowrap bg-teal text-white hover:bg-teal-dark active:bg-teal-dark font-body font-semibold text-[0.9375rem]"
              >
                {n.request}
              </a>
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? n.closeMenu : n.openMenu}
                className="lg:hidden press flex items-center justify-center size-11 rounded text-ink hover:bg-ground"
              >
                <MenuIcon open={open} className="size-6" />
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.nav
              id="mobile-menu"
              aria-label="Main"
              className="lg:hidden overflow-hidden border-t border-rule"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: dur.panel, ease: ease.out }}
            >
              <ul className="px-5 py-3 flex flex-col">
                {LINKS.map((l) => (
                  <li key={l.id}>
                    <a
                      href={`${base}#${l.id}`}
                      onClick={close}
                      className="flex items-center h-12 font-display font-semibold text-lg text-ink border-b border-rule"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
                <li className="pt-4 pb-2">
                  <a
                    href={`${base}#contact`}
                    onClick={close}
                    className="press flex items-center justify-center h-12 rounded bg-teal text-white font-body font-semibold"
                  >
                    {n.request}
                  </a>
                </li>
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
