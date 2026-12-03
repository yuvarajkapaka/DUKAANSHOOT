"use client";
import { AnimatePresence, m as motion, type PanInfo } from "framer-motion";
import { ArrowRight, Check, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AuthFrame } from "@/components/brand/auth-frame";
import { LogoMark } from "@/components/brand/logo-mark";
import { setLocaleCookie } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/i18n/config";
import { DUR, EASE, iconSwap, pop, slide, spring, stagger, wipe } from "@/lib/motion";
import { cn } from "@/lib/utils";

const GREETING: Record<Locale, string> = { en: "Hello", te: "నమస్కారం", hi: "नमस्ते" };

/** Four corner crop marks — the viewfinder of the camera. */
function CropMarks({ className }: { className?: string }) {
  const c = "absolute size-6 border-ink";
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <span className={cn(c, "top-0 left-0 border-t-2 border-l-2")} />
      <span className={cn(c, "top-0 right-0 border-t-2 border-r-2")} />
      <span className={cn(c, "bottom-0 left-0 border-b-2 border-l-2")} />
      <span className={cn(c, "right-0 bottom-0 border-r-2 border-b-2")} />
    </span>
  );
}

/**
 * One illustration per intro card: Photo → AI model → Sell.
 * Onboarding is seen once, so each card may play a short piece of theatre on
 * arrival — then it holds still while the shopkeeper reads.
 */
function IntroArt({ n }: { n: number }) {
  if (n === 0)
    // the viewfinder closes in on the garment, then the shutter fires
    return (
      <div className="relative mx-auto h-60 w-48">
        <motion.div className="absolute inset-4 overflow-hidden rounded-md" variants={wipe} initial="hidden" animate="show">
          <Image src="/samples/garments/saree-red-silk.jpg" alt="" fill className="object-cover" sizes="160px" priority />
          <motion.span className="absolute inset-0 bg-white" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0] }} transition={{ delay: 0.85, duration: 0.45, ease: EASE.out }} aria-hidden />
        </motion.div>
        <motion.div className="absolute inset-0" initial={{ scale: 1.18, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring.soft, delay: 0.25 }}>
          <CropMarks />
        </motion.div>
      </div>
    );
  if (n === 1)
    // before → after: the flat garment, then the model photo uncovered beside it
    return (
      <div className="mx-auto flex h-60 items-end justify-center gap-3">
        <figure className="w-24">
          <motion.div variants={wipe} initial="hidden" animate="show" className="relative aspect-[4/5] overflow-hidden rounded-md">
            <Image src="/samples/garments/saree-red-silk.jpg" alt="" fill sizes="96px" className="object-cover" />
          </motion.div>
          <figcaption className="num mt-1.5 text-left text-xs text-ink-soft">01</figcaption>
        </figure>
        <motion.span className="mb-24 text-ink-soft" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: DUR.normal, ease: EASE.out }} aria-hidden>
          <ArrowRight className="size-5" />
        </motion.span>
        <figure className="w-36">
          <motion.div variants={wipe} initial="hidden" animate="show" custom={0.55} className="relative aspect-[4/5] overflow-hidden rounded-md">
            <Image src="/samples/results/saree-red-silk-1.jpg" alt="" fill sizes="144px" className="object-cover" priority />
          </motion.div>
          <figcaption className="num mt-1.5 text-left text-xs text-ink-soft">02</figcaption>
        </figure>
      </div>
    );
  // the shop window fills frame by frame, then the first order lands
  return (
    <div className="relative mx-auto h-60 w-52">
      <motion.div variants={stagger(0.08, 0.1)} initial="hidden" animate="show" className="grid grid-cols-2 gap-2">
        {["p-red-kanjivaram-1", "p-pink-kurti-2", "p-kids-yellow-frock-1", "p-cream-kurta-1"].map((s) => (
          <motion.div key={s} variants={wipe} className="relative aspect-[4/5] overflow-hidden rounded-md">
            <Image src={`/samples/market/${s}.jpg`} alt="" fill sizes="100px" className="object-cover" />
          </motion.div>
        ))}
      </motion.div>
      <motion.span
        variants={pop}
        initial="hidden"
        animate="show"
        custom={0.85}
        className="absolute -right-5 bottom-8 inline-flex items-center gap-1.5 rounded-full bg-whatsapp px-3 py-1.5 text-sm font-bold text-white shadow-[var(--shadow-e2)]"
      >
        <ShoppingBag className="size-4" aria-hidden />
        +1
      </motion.span>
    </div>
  );
}

export default function Welcome() {
  const t = useTranslations("welcome");
  const ti = useTranslations("intro");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [stage, setStage] = useState<"lang" | number>("lang");
  // 1 = forward (the next card enters from the right), -1 = back
  const [dir, setDir] = useState(1);
  const go = (to: number) => {
    setDir(to > (typeof stage === "number" ? stage : -1) ? 1 : -1);
    setStage(to);
  };

  const pick = (l: Locale) => {
    setLocaleCookie(l);
    start(() => router.refresh());
  };
  const finish = () => {
    setLocaleCookie(locale);
    router.replace("/login");
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (typeof stage !== "number") return;
    if (info.offset.x < -60) {
      if (stage < 2) go(stage + 1);
      else finish();
    } else if (info.offset.x > 60 && stage > 0) go(stage - 1);
  };

  if (stage === "lang") {
    return (
      <AuthFrame>
        <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-5 pt-8 pb-6">
          <LogoMark size={34} className="anim-fade" />
          <h1 className="line-mask mt-10">
            <span className="anim-line display text-[3rem]" style={{ animationDelay: "80ms" }}>
              {t("title")}
            </span>
          </h1>
          <p className="anim-rise mt-2 text-lg text-ink-soft" style={{ animationDelay: "200ms" }}>
            {t("subtitle")}
          </p>

          {/* each language written in its own script, as big as the headline */}
          <div className="mt-8 border-t-2 border-ink" role="radiogroup" aria-label={t("subtitle")}>
            {LOCALES.map((l, i) => {
              const on = l === locale;
              return (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  style={{ animationDelay: `${260 + i * 70}ms` }}
                  onClick={() => pick(l)}
                  className="anim-rise group flex min-h-[88px] w-full items-center justify-between gap-4 border-b border-line text-left transition-colors"
                >
                  <span>
                    <span className={cn("block font-display text-[2rem] leading-tight transition-colors duration-150", on ? "text-ink" : "text-ink-soft group-hover:text-ink")}>{LOCALE_LABELS[l].native}</span>
                    <span className="text-[15px] text-ink-soft">
                      {GREETING[l]} · {LOCALE_LABELS[l].english}
                    </span>
                  </span>
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-150", on ? "bg-accent text-on-accent" : "shadow-[inset_0_0_0_1.5px_var(--line)]")}>
                    <AnimatePresence initial={false}>
                      {on ? (
                        <motion.span key="c" {...iconSwap}>
                          <Check className="size-[18px]" strokeWidth={2.75} aria-hidden />
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-auto pt-8">
            <Button size="lg" block loading={pending} onClick={() => go(0)}>
              {t("continue")}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </main>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame>
      <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col overflow-hidden px-5 pt-6 pb-6">
        <div className="flex items-center justify-between">
          <span className="num text-sm font-semibold text-ink-soft" aria-hidden>
            {String(stage + 1).padStart(2, "0")} / 03
          </span>
          <Button variant="ghost" size="sm" onClick={finish}>
            {ti("skip")}
          </Button>
        </div>
        <motion.div className="flex flex-1 touch-pan-y flex-col justify-center" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.3} onDragEnd={onDragEnd}>
          <AnimatePresence mode="wait" custom={dir}>
            <motion.section key={stage} custom={dir} variants={slide} initial="hidden" animate="show" exit="exit" aria-live="polite">
              <IntroArt n={stage} />
              <h1 className="display mt-10 text-[2.6rem]">{ti(`s${stage + 1}t` as "s1t")}</h1>
              <p className="mt-3 max-w-sm text-lg text-ink-soft">{ti(`s${stage + 1}b` as "s1b")}</p>
            </motion.section>
          </AnimatePresence>
        </motion.div>
        {/* progress: three ink segments, the current one fills */}
        <div className="my-6 flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((n) => (
            <span key={n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
              <span className={cn("block h-full origin-left bg-ink transition-transform duration-500 ease-out", n <= stage ? "scale-x-100" : "scale-x-0")} />
            </span>
          ))}
        </div>
        <Button size="lg" block onClick={() => (stage < 2 ? go(stage + 1) : finish())}>
          {stage < 2 ? ti("next") : ti("start")}
          <ArrowRight aria-hidden />
        </Button>
      </main>
    </AuthFrame>
  );
}
