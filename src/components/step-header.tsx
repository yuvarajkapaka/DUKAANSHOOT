"use client";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * The three-step "make photos" flow: three ink segments. Finished steps are
 * already filled; the current one draws itself in as the page arrives.
 */
export function StepHeader({ step, title }: { step: 1 | 2 | 3; title: string }) {
  const t = useTranslations("common");
  return (
    <div className="mx-auto max-w-3xl px-4">
      <div className="flex items-center gap-1.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
            {n <= step ? <span className={cn("block h-full bg-ink", n === step && "anim-draw-x")} style={n === step ? { animationDelay: "120ms" } : undefined} /> : null}
          </span>
        ))}
      </div>
      <p className="eyebrow mt-3 num">
        {t("step", { n: step })}
      </p>
      <h1 className="mt-0.5 font-display text-[1.9rem] leading-[1.02] md:text-[2.3rem]">{title}</h1>
    </div>
  );
}
