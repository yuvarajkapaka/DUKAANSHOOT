"use client";
import { AnimatePresence, m as motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { haptic } from "@/lib/client/effects";
import { DUR, EASE, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useMarketState } from "../market-state";

const PARTICLES = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

/** Wishlist heart: fills rani pink with a small pop and a short burst (saving is a rare, happy act). */
export function HeartButton({ productId, className, size = "md" }: { productId: string; className?: string; size?: "md" | "lg" }) {
  const t = useTranslations("market");
  const { wishlist, toggleWishlist } = useMarketState();
  const on = wishlist.has(productId);
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t("unsave") : t("save")}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        haptic(12);
        const r = await toggleWishlist(productId);
        if (r) setBurst((b) => b + 1);
      }}
      className={cn(
        "relative flex items-center justify-center rounded-full transition-[transform,background-color] duration-200 active:scale-90",
        on ? "bg-rose" : "bg-white/92",
        size === "lg" ? "size-12" : "size-11",
        className,
      )}
    >
      <motion.span key={`h${burst}`} initial={burst ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={spring.joy}>
        <Heart className={cn(size === "lg" ? "size-6" : "size-5", on ? "fill-white text-white" : "text-night")} strokeWidth={2} aria-hidden />
      </motion.span>
      <AnimatePresence>
        {burst ? (
          <span key={burst} className="pointer-events-none absolute inset-0" aria-hidden>
            {PARTICLES.map((a, i) => (
              <motion.span
                key={i}
                className="absolute top-1/2 left-1/2 size-1.5 rounded-full"
                style={{ background: i % 2 ? "#C8155E" : "#F3B21B" }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: Math.cos(a) * 26, y: Math.sin(a) * 26, opacity: 0, scale: 0.4 }}
                transition={{ duration: DUR.slow, ease: EASE.out }}
              />
            ))}
          </span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}
