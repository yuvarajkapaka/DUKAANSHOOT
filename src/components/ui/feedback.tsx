"use client";
import { animate, m as motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { EASE } from "@/lib/motion";
import { Button } from "./button";
import { useTabEntry } from "./reveal";

/**
 * The empty rail of a shop: a hanger drawn in one line, with a blank haldi
 * hang-tag on a thread. The tag swings once as it arrives (an empty screen is a
 * rare moment, so it may have a little life) and then hangs still. When something
 * went wrong the tag has come off and lies on the floor instead.
 */
function HangerArt({ mood = "empty" }: { mood?: "empty" | "error" }) {
  return (
    <svg viewBox="0 0 140 112" className="h-28 w-auto md:h-32" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <g stroke="var(--muted)" strokeWidth="2.5">
        <path d="M70 12c0-7 10-7 10 0 0 6-10 7-10 14" />
        <path d="M70 26 22 58c-4 3-2 8 3 8h90c5 0 7-5 3-8L70 26z" />
      </g>
      {mood === "empty" ? (
        <g className="empty-tag">
          <path d="M98 66v12" stroke="var(--muted)" strokeWidth="1.5" />
          <path d="M91 82l7-5 7 5v22a2 2 0 0 1-2 2H93a2 2 0 0 1-2-2z" fill="#f3b21b" />
          <circle cx="98" cy="84" r="1.8" fill="var(--bg)" />
          <path d="M94 92h8M94 97h5" stroke="#16140f" strokeOpacity=".35" strokeWidth="1.5" />
        </g>
      ) : (
        <g transform="rotate(-72 104 100)">
          <path d="M97 96l7-5 7 5v18a2 2 0 0 1-2 2H99a2 2 0 0 1-2-2z" fill="#f3b21b" />
          <circle cx="104" cy="98" r="1.8" fill="var(--bg)" />
        </g>
      )}
      <path d="M10 108h120" stroke="var(--line)" strokeWidth="2" />
    </svg>
  );
}

export function EmptyState({ title, body, action, className }: { title: string; body?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("anim-rise flex flex-col items-center gap-2 rounded-[var(--radius-card)] px-6 py-10 text-center", className)}>
      <HangerArt />
      <p className="mt-3 font-display text-[1.9rem] leading-[1.05]">{title}</p>
      {body ? <p className="max-w-xs text-[15px] text-ink-soft">{body}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ onRetry, className }: { onRetry: () => void; className?: string }) {
  const t = useTranslations("common");
  return (
    <div className={cn("anim-rise flex flex-col items-center gap-2 px-6 py-10 text-center", className)}>
      <HangerArt mood="error" />
      <p className="mt-3 font-display text-[1.9rem] leading-[1.05]">{t("somethingWrong")}</p>
      <Button className="mt-3" onClick={onRetry}>
        <RefreshCw aria-hidden />
        {t("retry")}
      </Button>
    </div>
  );
}

/** Number that counts up when it scrolls into view. */
export function Counter({ value, className, format = (n: number) => n.toLocaleString("en-IN") }: { value: number; className?: string; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const instant = useTabEntry();
  const mv = useMotionValue(instant ? value : 0);
  const text = useTransform(mv, (v) => format(Math.round(v)));
  useEffect(() => {
    if (!inView) return;
    if (instant) return mv.set(value);
    const c = animate(mv, value, { duration: 0.8, ease: EASE.out });
    return () => c.stop();
  }, [inView, value, mv, instant]);
  return (
    <motion.span ref={ref} className={className}>
      {text}
    </motion.span>
  );
}

/** Pull down at the top of a list to refresh (touch only). */
export function PullToRefresh({ onRefresh, children }: { onRefresh: () => Promise<unknown> | void; children: React.ReactNode }) {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const start = useRef<number | null>(null);
  const THRESHOLD = 70;
  return (
    <div
      onTouchStart={(e) => {
        start.current = window.scrollY <= 0 ? e.touches[0].clientY : null;
      }}
      onTouchMove={(e) => {
        if (start.current === null || busy) return;
        const d = e.touches[0].clientY - start.current;
        setPull(d > 0 ? Math.min(110, d * 0.5) : 0);
      }}
      onTouchEnd={async () => {
        if (pull >= THRESHOLD && !busy) {
          setBusy(true);
          setPull(56);
          await onRefresh();
          setBusy(false);
        }
        setPull(0);
        start.current = null;
      }}
    >
      <div className="pointer-events-none flex h-0 justify-center overflow-visible" aria-hidden>
        <span
          className="mt-2 flex size-10 items-center justify-center rounded-full bg-paper shadow-soft transition-opacity"
          style={{ transform: `translateY(${pull - 20}px) rotate(${pull * 4}deg)`, opacity: pull ? Math.min(1, pull / THRESHOLD) : 0 }}
        >
          <RefreshCw className={cn("size-5 text-ink", busy && "animate-spin")} />
        </span>
      </div>
      <div style={{ transform: pull ? `translateY(${pull}px)` : undefined, transition: start.current === null ? "transform var(--dur-normal) var(--ease-out)" : undefined }}>{children}</div>
    </div>
  );
}
