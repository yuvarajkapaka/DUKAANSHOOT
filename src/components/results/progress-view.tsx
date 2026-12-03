"use client";
import { AnimatePresence, m as motion } from "framer-motion";
import { WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { DUR, EASE, enter } from "@/lib/motion";

/**
 * The AI generation screen, as a print developing.
 *
 * The garment photo sits in its frame as a pale, colourless negative; colour
 * comes up from the top exactly as far as the job has progressed, with a thin
 * ink line at the developing edge. Every bit of movement on this screen is the
 * real progress — nothing floats, glows or loops to fill the wait.
 */
export function ProgressView({ progress, slow, thumb }: { progress: number; slow: boolean; thumb?: string }) {
  const t = useTranslations("results");
  const te = useTranslations("errors");
  const p = Math.max(3, Math.min(100, Math.round(progress)));
  const step = p < 25 ? 1 : p < 50 ? 2 : p < 75 ? 3 : p < 92 ? 4 : 5;
  const develop = { duration: 0.9, ease: EASE.out };
  return (
    <div className="flex flex-col items-center px-4 pt-4" role="status" aria-live="polite">
      <div className="relative aspect-[4/5] w-52 overflow-hidden rounded-[10px] bg-cream-deep shadow-[0_0_0_1px_var(--hairline)] md:w-60">
        {thumb ? (
          <>
            {/* the negative */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb} alt="" className="absolute inset-0 size-full object-cover opacity-35 grayscale" />
            {/* the print, coming up from the top */}
            <motion.div className="absolute inset-0" initial={{ clipPath: "inset(0% 0% 100% 0%)" }} animate={{ clipPath: `inset(0% 0% ${100 - p}% 0%)` }} transition={develop}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb} alt="" className="size-full object-cover" />
            </motion.div>
          </>
        ) : (
          <motion.div className="absolute inset-0 origin-top bg-ink/10" initial={{ scaleY: 0 }} animate={{ scaleY: p / 100 }} transition={develop} />
        )}
        {/* the developing edge */}
        {/* (a full-height layer translated by p% of its own height, so it moves on transform only) */}
        <motion.span className="pointer-events-none absolute inset-0" initial={{ y: "0%" }} animate={{ y: `${p}%` }} transition={develop} aria-hidden>
          <span className="block h-0.5 -translate-y-1/2 bg-ink" />
        </motion.span>
      </div>

      <p className="num mt-6 text-[4.5rem] leading-none font-bold">
        {p}
        <span className="text-[2rem] text-ink-soft">%</span>
      </p>
      <div className="mt-2 h-14 text-center">
        <AnimatePresence mode="wait">
          <motion.p key={step} variants={enter} initial="hidden" animate="show" exit="exit" className="font-display text-2xl leading-tight">
            {t(`progress${step}` as "progress1")}
          </motion.p>
        </AnimatePresence>
      </div>
      <p className="max-w-xs text-center text-ink-soft">{t("waitNote")}</p>
      {slow ? (
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.normal, ease: EASE.out }} className="mt-4 inline-flex items-center gap-2 rounded-full bg-haldi/20 px-4 py-2 font-semibold text-ink">
          <WifiOff className="size-5" aria-hidden />
          {te("network")}
        </motion.p>
      ) : null}
    </div>
  );
}
