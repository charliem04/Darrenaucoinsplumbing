"use client";

/** The /demo/ page's frame: the options state, and the nav overlap the heroes pad for. */
import type { CSSProperties, ReactNode } from "react";
import { DemoProvider, useDemo } from "@/lib/demo";
import { OVERLAP } from "./NavVariants";
import { Switcher } from "./Switcher";

function Frame({ children }: { children: ReactNode }) {
  const { choice } = useDemo();
  const over = OVERLAP[choice.nav];
  return (
    <div id="top" className="relative w-full overflow-x-clip" style={over ? ({ "--nav-over": over } as CSSProperties) : undefined}>
      {children}
      <Switcher />
    </div>
  );
}

export function DemoRoot({ children }: { children: ReactNode }) {
  return (
    <DemoProvider>
      <Frame>{children}</Frame>
    </DemoProvider>
  );
}
