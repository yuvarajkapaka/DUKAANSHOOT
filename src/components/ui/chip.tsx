"use client";
import { AnimatePresence, m as motion } from "framer-motion";
import { Check } from "lucide-react";
import { haptic } from "@/lib/client/effects";
import { iconSwap } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Big, round choice chip. Selected = solid ink with a check that swaps in. */
export function Chip({
  selected,
  onClick,
  children,
  className,
  swatch,
  role = "radio",
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  swatch?: string;
  role?: "radio" | "checkbox";
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={() => {
        haptic(8);
        onClick();
      }}
      className={cn(
        "inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-[transform,background-color,color,box-shadow] duration-150 active:scale-[0.96]",
        selected
          ? "bg-ink text-cream"
          : "bg-paper text-ink shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--fg)]",
        className,
      )}
    >
      {swatch ? <span className="size-6 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]" style={{ background: swatch }} aria-hidden /> : null}
      <AnimatePresence initial={false}>
        {selected && !swatch ? (
          <motion.span {...iconSwap}>
            <Check className="size-[18px]" strokeWidth={2.75} aria-hidden />
          </motion.span>
        ) : null}
      </AnimatePresence>
      {children}
    </button>
  );
}

export function ChipGroup({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex flex-wrap gap-2.5", className)}>
      {children}
    </div>
  );
}
