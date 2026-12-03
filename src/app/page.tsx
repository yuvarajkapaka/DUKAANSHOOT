"use client";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LogoDraw } from "@/components/brand/logo-draw";
import { useSession } from "@/components/providers";
import { LOCALE_COOKIE } from "@/i18n/config";

/**
 * Splash: the mark assembles itself, the name slides up out of its baseline,
 * the promise fades in under it. Paper background, so it hands over to the
 * installed-app splash (same colour) without a flash. All CSS: it plays before
 * any JavaScript arrives on a slow connection.
 */
export default function Splash() {
  const t = useTranslations("common");
  const { status, profile } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    const timer = setTimeout(() => {
      const chosen = document.cookie.split("; ").some((c) => c.startsWith(LOCALE_COOKIE + "="));
      if (!chosen) router.replace("/welcome");
      else router.replace(profile?.role === "seller" ? "/seller" : "/market");
    }, 1400);
    return () => clearTimeout(timer);
  }, [status, profile, router]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <LogoDraw size={84} />

      <h1 className="line-mask mt-7">
        <span className="anim-line display text-[3.25rem] md:text-[4.5rem]" style={{ animationDelay: "380ms" }}>
          {t("appName")}
        </span>
      </h1>
      <p className="anim-rise mt-3 max-w-sm text-lg text-balance text-ink-soft" style={{ animationDelay: "620ms" }}>
        {t("tagline")}
      </p>

      <p className="anim-fade absolute inset-x-0 bottom-[max(28px,env(safe-area-inset-bottom))] text-sm text-ink-soft" style={{ animationDelay: "900ms" }} aria-hidden>
        English · తెలుగు · हिन्दी
      </p>
    </main>
  );
}
