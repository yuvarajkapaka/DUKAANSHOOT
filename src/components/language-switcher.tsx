"use client";
import { Check, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LOCALE_COOKIE, LOCALE_LABELS, LOCALES, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { useSession } from "./providers";
import { Sheet } from "./ui/sheet";

export function setLocaleCookie(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
}

export function useChangeLocale() {
  const router = useRouter();
  const session = useSession();
  const [pending, start] = useTransition();
  return {
    pending,
    change: (l: Locale) => {
      setLocaleCookie(l);
      if (session.repo && session.profile) {
        session.repo.updateProfile({ language: l }).then(session.setProfile).catch(() => {});
      }
      start(() => router.refresh());
    },
  };
}

/** Language switcher shown on every screen: globe + current language name. */
const SHORT: Record<Locale, string> = { en: "EN", te: "తె", hi: "हि" };

export function LanguageSwitcher({ className, compact }: { className?: string; compact?: boolean }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  const { change, pending } = useChangeLocale();
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold shadow-[inset_0_0_0_1px_var(--line)] transition-[box-shadow,transform] duration-150 hover:shadow-[inset_0_0_0_1px_var(--fg)] active:scale-95", className)}
      >
        <Languages className="size-[18px]" aria-hidden />
        <span className="sr-only">{t("language")}: </span>
        <span>{compact ? SHORT[locale] : LOCALE_LABELS[locale].native}</span>
        {compact ? <span className="sr-only"> ({LOCALE_LABELS[locale].native})</span> : null}
      </button>
      <Sheet open={open} onOpenChange={setOpen} title={t("language")}>
        <div className="grid border-t-2 border-ink pb-4">
          {LOCALES.map((l) => (
            <button
              key={l}
              type="button"
              disabled={pending}
              onClick={() => {
                change(l);
                setOpen(false);
              }}
              className={cn(
                "flex min-h-16 items-center justify-between border-b border-line text-left font-display text-2xl transition-colors duration-150",
                l === locale ? "text-ink" : "text-ink-soft hover:text-ink",
              )}
            >
              <span>
                {LOCALE_LABELS[l].native}
                {l !== "en" ? <span className="ml-2 font-sans text-base font-normal text-ink-soft">{LOCALE_LABELS[l].english}</span> : null}
              </span>
              {l === locale ? <Check className="size-6 text-accent" strokeWidth={2.5} aria-hidden /> : null}
            </button>
          ))}
        </div>
      </Sheet>
    </>
  );
}
