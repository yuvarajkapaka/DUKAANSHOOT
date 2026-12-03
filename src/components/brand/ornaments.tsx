"use client";
import { m } from "framer-motion";
import { useTabEntry } from "@/components/ui/reveal";
import { drawX, enter, inView, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The "Dukaan Studio" editorial kit.
 *
 * There is no decoration layer any more: no mandalas, lattices, sparkles or foil.
 * A page is composed with three things — a heavy ink rule that opens a section,
 * condensed headlines, and the photographs themselves.
 */

/** A thin divider. */
export function Rule({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={cn("rule", className)} style={style} />;
}

/**
 * Section heading, ledger style: a 2px ink rule draws across, then the condensed
 * title and an optional count / action sit underneath it.
 *
 *   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *   New arrivals                             See all →
 */
export function SectionHead({
  eyebrow,
  title,
  action,
  id,
  className,
}: {
  /** a short note shown at the right of the rule (a count, a city) */
  eyebrow?: string;
  title: React.ReactNode;
  action?: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <m.div {...inView} initial={useTabEntry() ? false : "hidden"} variants={stagger(0.06)} className={cn("mb-4", className)}>
      <m.span aria-hidden variants={drawX} className="rule-ink origin-left" />
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <m.h2 variants={enter} id={id} className="font-display text-[1.65rem] leading-none md:text-[2.1rem]">
            {title}
          </m.h2>
          {eyebrow ? (
            <m.p variants={enter} className="eyebrow mt-1.5">
              {eyebrow}
            </m.p>
          ) : null}
        </div>
        {action ? (
          <m.div variants={enter} className="shrink-0">
            {action}
          </m.div>
        ) : null}
      </div>
    </m.div>
  );
}

/** The small label above a heading. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("eyebrow", className)}>{children}</p>;
}
