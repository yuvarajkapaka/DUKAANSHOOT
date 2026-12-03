import { cn } from "@/lib/utils";
import { AWNING, LENS } from "./logo-glyph";

/** The brand mark (awning over a lens) with the condensed wordmark beside it. */
export function LogoMark({
  size = 40,
  label = "DukaanShoot",
  wordmark = true,
  className,
  wordClass,
}: {
  size?: number;
  label?: string;
  wordmark?: boolean;
  className?: string;
  wordClass?: string;
}) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-2.5", className)}>
      <svg viewBox="0 0 512 512" width={size} height={size} aria-hidden className="shrink-0">
        <rect width="512" height="512" rx="116" fill="#c8155e" />
        <path d={AWNING} fill="#fff" />
        <circle {...LENS} fill="none" stroke="#fff" strokeWidth="34" />
        <circle cx={LENS.cx} cy={LENS.cy} r="16" fill="#fff" />
      </svg>
      {wordmark ? <span className={cn("font-display text-[22px] leading-none font-bold tracking-[-0.03em] [font-stretch:78%]", wordClass)}>{label}</span> : null}
    </span>
  );
}
