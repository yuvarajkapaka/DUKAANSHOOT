import { useTranslations } from "next-intl";
import Image from "next/image";
import { LogoMark } from "./logo-mark";

const SHEET = ["p-red-kanjivaram-1", "p-pink-kurti-2", "p-cream-kurta-1", "p-kids-yellow-frock-1", "p-maroon-bridal-1", "p-blue-check-shirt-2"];
// the three promises, reused from the intro cards so they stay translated
const PROOF = ["s1t", "s2t", "s3t"] as const;

/**
 * Phones: just the form.
 * Laptops/desktops: an ink panel laid out like a photographer's contact sheet —
 * the promise in big condensed type, three numbered steps, and a strip of
 * frames that are uncovered one after another, each with its frame number.
 */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  const t = useTranslations("common");
  const ti = useTranslations("intro");
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(460px,560px)]">
      <aside className="panel-ink relative hidden flex-col p-12 lg:flex xl:p-16" aria-hidden>
        <LogoMark size={36} label={t("appName")} wordClass="text-on-ink" />

        <p className="display mt-auto max-w-xl pt-16 text-[3.6rem] text-on-ink xl:text-[4.4rem]">
          <span className="line-mask">
            <span className="anim-line" style={{ animationDelay: "120ms" }}>
              {t("tagline")}
            </span>
          </span>
        </p>

        <ol className="mt-8 grid max-w-xl grid-cols-3 gap-6 border-t border-white/15 pt-5">
          {PROOF.map((p, i) => (
            <li key={p} className="anim-rise" style={{ animationDelay: `${320 + i * 80}ms` }}>
              <span className="num block text-sm text-white/45">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-1 block text-[15px] leading-snug font-semibold text-on-ink">{ti(p)}</span>
            </li>
          ))}
        </ol>

        {/* the contact sheet */}
        <div className="mt-12 grid grid-cols-6 gap-3">
          {SHEET.map((src, i) => (
            <figure key={src}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-white/5">
                <Image src={`/samples/market/${src}.jpg`} alt="" fill sizes="140px" className="anim-wipe object-cover" style={{ animationDelay: `${450 + i * 90}ms` }} />
              </div>
              <figcaption className="num mt-1.5 text-[12px] text-white/45">{String(i + 1).padStart(2, "0")}A</figcaption>
            </figure>
          ))}
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
