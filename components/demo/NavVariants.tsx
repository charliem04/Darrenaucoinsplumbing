"use client";

/**
 * Nav options for /demo/ (see lib/demo.tsx). "a" is the shipping Nav;
 * b–d are alternatives built from the same links, copy and call
 * behaviour, so the comparison is about layout and feel only.
 */
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { client } from "@/client.config";
import { phoneDisplay } from "@/lib/phone";
import { dur, ease } from "@/lib/motion";
import { useDemo } from "@/lib/demo";
import { CallLink } from "../CallCard";
import { MenuIcon, PhoneIcon, PinIcon } from "../Icons";
import { LINKS, Nav, useActiveSection } from "../Nav";

const n = client.nav;

/** Past `y` px of scroll. */
function useScrolled(y = 24) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const on = () => setPast(window.scrollY > y);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [y]);
  return past;
}

function Logo({ size = "md", tone = "dark" }: { size?: "md" | "lg"; tone?: "dark" | "light" }) {
  const big = size === "lg";
  return (
    <a href="#top" className="press flex items-center gap-2.5 md:gap-3 min-w-0 rounded" aria-label={`${client.businessName} — home`}>
      <span
        className={`relative shrink-0 overflow-hidden rounded-[4px] bg-white transition-all duration-300 ease-brand ${
          big ? "h-9 w-[60px] md:h-14 md:w-[93px]" : "h-8 w-[53px] md:h-11 md:w-[73px]"
        } ${tone === "light" ? "ring-1 ring-rule" : ""}`}
      >
        <Image src="/images/logo-nav.webp" alt="" fill priority sizes="93px" className="object-contain p-0.5" />
      </span>
      <span
        className={`font-display font-semibold leading-tight truncate transition-all duration-300 ease-brand text-[1rem] min-[380px]:text-[1.0625rem] ${
          big ? "md:text-[1.5rem]" : "md:text-[1.375rem]"
        } ${tone === "light" ? "text-ink" : "text-white"}`}
      >
        {client.businessName}
      </span>
    </a>
  );
}

function Links({ tone, layoutId }: { tone: "dark" | "light"; layoutId: string }) {
  const active = useActiveSection(true);
  const light = tone === "light";
  return (
    <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
      {LINKS.map((l) => (
        <a
          key={l.id}
          href={`#${l.id}`}
          aria-current={active === l.id ? "location" : undefined}
          className={`press relative px-3 py-2 rounded font-body font-medium text-[0.9375rem] transition-colors ${
            light
              ? active === l.id
                ? "text-ink"
                : "text-ink-2 hover:text-ink"
              : active === l.id
                ? "text-white"
                : "text-white/70 hover:text-white"
          }`}
        >
          {l.label}
          {active === l.id && (
            <motion.span
              layoutId={layoutId}
              className={`absolute left-3 right-3 -bottom-[1px] h-[2px] rounded-full ${light ? "bg-teal" : "bg-teal-light"}`}
              transition={{ type: "spring", stiffness: 500, damping: 45 }}
            />
          )}
        </a>
      ))}
    </nav>
  );
}

function MenuButton({ open, onClick, tone }: { open: boolean; onClick: () => void; tone: "dark" | "light" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls="mobile-menu"
      aria-label={open ? n.closeMenu : n.openMenu}
      className={`lg:hidden press flex items-center justify-center size-11 rounded ${
        tone === "light" ? "text-ink hover:bg-ground" : "hover:bg-white/[0.06] active:bg-white/[0.1]"
      }`}
    >
      <MenuIcon open={open} className="size-6" />
    </button>
  );
}

function MobileMenu({ open, close, className = "", tone = "dark" }: { open: boolean; close: () => void; className?: string; tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.nav
          id="mobile-menu"
          aria-label="Main"
          className={`lg:hidden overflow-hidden ${className}`}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: dur.panel, ease: ease.out }}
        >
          <ul className="px-5 py-3 flex flex-col">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={close}
                  className={`flex items-center h-12 font-display font-semibold text-lg border-b ${
                    light ? "text-ink border-rule" : "text-white/85 hover:text-white border-white/[0.06]"
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="pt-4 pb-2">
              <a href="#contact" onClick={close} className="press flex items-center justify-center h-12 rounded bg-teal text-white font-body font-semibold">
                {n.request}
              </a>
            </li>
          </ul>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

/* ── b: Two-tier ─────────────────────────────────────────────────── */

function NavTwoTier() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(40);
  const a = client.address;
  return (
    <header className="sticky top-0 z-50 w-full">
      {/* The status strip: what a plumber's van door says. Tucks away on scroll. */}
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-brand bg-navy-deep text-white ${
          scrolled ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 md:px-10 lg:px-24">
            <div className="mx-auto max-w-content flex items-center gap-5 h-9 text-[0.8125rem] font-body font-medium">
              <span className="inline-flex items-center gap-2 text-white/85">
                <span className="relative flex size-2 shrink-0" aria-hidden="true">
                  <span className="ping-soft absolute inset-0 rounded-full bg-green-lift" />
                  <span className="relative size-2 rounded-full bg-green-lift" />
                </span>
                <span className="md:hidden">24/7 emergencies</span>
                <span className="hidden md:inline">{client.callCard.body}</span>
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-white/60">
                <PinIcon className="size-4" />
                {a.street}, {a.city}, {a.region}
              </span>
              <span className="hidden lg:inline text-white/60">Shop hours Mon–Fri, 7am–5pm</span>
              <CallLink className="ml-auto inline-flex items-center gap-1.5 font-semibold text-white hover:text-teal-light tabular">
                <PhoneIcon className="size-4 text-teal-light" />
                {phoneDisplay}
              </CallLink>
            </div>
          </div>
        </div>
      </div>

      <div className={`bg-white text-ink border-b border-rule transition-shadow duration-300 ${scrolled ? "shadow-[0_6px_24px_-12px_rgb(0_26_43/0.35)]" : ""}`}>
        <div className="px-5 md:px-10 lg:px-24">
          <div className="mx-auto max-w-content flex items-center gap-3 md:gap-4 h-[60px] md:h-[72px]">
            <Logo tone="light" />
            <div className="ml-auto flex items-center gap-2">
              <Links tone="light" layoutId="nav-active-b" />
              <a
                href="#contact"
                className="press hidden md:inline-flex items-center h-10 px-4 ml-2 rounded whitespace-nowrap bg-teal text-white hover:bg-teal-dark font-body font-semibold text-[0.9375rem]"
              >
                {n.request}
              </a>
              <MenuButton open={open} onClick={() => setOpen((o) => !o)} tone="light" />
            </div>
          </div>
        </div>
        <MobileMenu open={open} close={() => setOpen(false)} tone="light" className="border-t border-rule" />
      </div>
    </header>
  );
}

/* ── c: Overlay → condensed ──────────────────────────────────────── */

/** Height the overlay and pill navs float over the hero by; heroes pad for it. */
export const OVERLAP: Record<string, string> = { c: "88px", d: "84px" };

function NavOverlay() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(24);
  const solid = scrolled || open;
  return (
    <header
      className={`sticky top-0 z-50 w-full text-white transition-[background-color,box-shadow,backdrop-filter] duration-300 ease-brand ${
        solid ? "bg-navy-bar/85 backdrop-blur-md shadow-[0_1px_0_rgb(255_255_255/0.08)]" : "bg-transparent"
      }`}
      style={{ marginBottom: `-${OVERLAP.c}` }}
    >
      <div className="px-5 md:px-10 lg:px-24">
        <div
          className={`mx-auto max-w-content flex items-center gap-3 md:gap-4 transition-[height] duration-300 ease-brand ${
            scrolled ? "h-[60px] md:h-[64px]" : "h-[72px] md:h-[88px]"
          }`}
        >
          <Logo size={scrolled ? "md" : "lg"} />
          <div className="ml-auto flex items-center gap-2">
            <Links tone="dark" layoutId="nav-active-c" />
            <CallLink className="press hidden md:inline-flex items-center gap-2 h-10 px-4 ml-2 rounded-full border border-white/30 hover:border-white/60 hover:bg-white/[0.06] font-display font-semibold text-[1.0625rem] tabular whitespace-nowrap">
              <PhoneIcon className="size-[18px] text-teal-light" />
              {phoneDisplay}
            </CallLink>
            <CallLink className="md:hidden press flex items-center justify-center size-11 rounded bg-teal">
              <PhoneIcon className="size-5" />
              <span className="sr-only">
                {n.call} {phoneDisplay}
              </span>
            </CallLink>
            <MenuButton open={open} onClick={() => setOpen((o) => !o)} tone="dark" />
          </div>
        </div>
      </div>
      <MobileMenu open={open} close={() => setOpen(false)} className="border-t border-white/[0.08]" />
    </header>
  );
}

/* ── d: Floating pill ────────────────────────────────────────────── */

function NavPill() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(24);
  return (
    <header className="sticky top-3 md:top-4 z-50 w-full px-3 md:px-6" style={{ marginBottom: `-${OVERLAP.d}` }}>
      <div
        className={`mx-auto max-w-[72rem] text-white bg-navy-bar/90 backdrop-blur-md border border-white/[0.1] transition-[box-shadow,border-radius] duration-300 ease-brand ${
          open ? "rounded-[24px]" : "rounded-[36px]"
        } ${scrolled ? "shadow-[0_14px_40px_-14px_rgb(0_10_20/0.7)]" : "shadow-[0_8px_24px_-16px_rgb(0_10_20/0.6)]"}`}
      >
        <div className="flex items-center gap-2 h-[60px] md:h-[64px] pl-3 pr-2 md:pl-4">
          <Logo />
          <div className="ml-auto flex items-center gap-1.5">
            <Links tone="dark" layoutId="nav-active-d" />
            <CallLink className="press inline-flex items-center gap-2 h-11 md:h-12 px-3 md:px-5 ml-1 rounded-full bg-teal hover:bg-teal-dark font-display font-semibold text-[1.0625rem] tabular whitespace-nowrap">
              <PhoneIcon className="size-5" />
              <span className="hidden md:inline">{phoneDisplay}</span>
              <span className="sr-only md:hidden">
                {n.call} {phoneDisplay}
              </span>
            </CallLink>
            <MenuButton open={open} onClick={() => setOpen((o) => !o)} tone="dark" />
          </div>
        </div>
        <MobileMenu open={open} close={() => setOpen(false)} className="border-t border-white/[0.08]" />
      </div>
    </header>
  );
}

export function DemoNav() {
  const { choice } = useDemo();
  const map: Record<string, ReactNode> = {
    a: <Nav />,
    b: <NavTwoTier />,
    c: <NavOverlay />,
    d: <NavPill />,
  };
  return <>{map[choice.nav]}</>;
}
