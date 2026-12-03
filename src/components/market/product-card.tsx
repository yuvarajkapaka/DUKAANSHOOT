"use client";
import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { haptic } from "@/lib/client/effects";
import { gridDelay, inView, rise } from "@/lib/motion";
import { useTabEntry } from "../ui/reveal";
import { useMarketState } from "../market-state";
import type { Product, Shop } from "@/lib/market/types";
import { cn, rupees } from "@/lib/utils";
import { SmartImage } from "../ui/smart-image";
import { HeartButton } from "./heart-button";

/**
 * Starts a View Transition so the card image expands into the product page
 * hero (shared-element). Falls back to a normal navigation.
 */
export function navigateWithTransition(router: ReturnType<typeof useRouter>, href: string, img?: HTMLElement | null) {
  const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => { ready: Promise<void>; finished: Promise<void> } };
  if (!doc.startViewTransition || !img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    router.push(href);
    return;
  }
  // only one element may carry the name when the transition starts
  document.querySelectorAll<HTMLElement>("[style*='product-hero']").forEach((el) => (el.style.viewTransitionName = ""));
  img.style.viewTransitionName = "product-hero";
  const vt = doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        const w = window as Window & { __heroReady?: () => void };
        const done = () => {
          img.style.viewTransitionName = "";
          w.__heroReady = undefined;
          resolve();
        };
        w.__heroReady = done;
        router.push(href);
        setTimeout(done, 1200);
      }),
  );
  // a transition can be skipped (e.g. the phone rotates) — navigation still happens, so ignore it
  vt.ready.catch(() => {});
  vt.finished.catch(() => {});
}

const CARD_SIZES = "(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, (max-width: 1535px) 20vw, 240px";

export function ProductCard({ product, shop, index = 0, priority }: { product: Product; shop?: Shop | null; index?: number; priority?: boolean }) {
  const t = useTranslations("market");
  const router = useRouter();
  const imgRef = useRef<HTMLDivElement>(null);
  const { toggleWishlist } = useMarketState();
  // long-press (touch) saves to the wishlist instead of opening the product
  const press = useRef<{ timer?: ReturnType<typeof setTimeout>; fired: boolean }>({ fired: false });
  const startPress = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") return;
    press.current.fired = false;
    press.current.timer = setTimeout(() => {
      press.current.fired = true;
      haptic(25);
      void toggleWishlist(product.id);
    }, 550);
  };
  const endPress = () => clearTimeout(press.current.timer);
  const instant = useTabEntry();
  const href = `/product/${product.id}`;
  const sold = product.status === "soldout" || product.stock <= 0;
  const off = product.mrpPaise && product.mrpPaise > product.pricePaise ? Math.round((1 - product.pricePaise / product.mrpPaise) * 100) : 0;
  return (
    // reveals as its row scrolls in; the column sets a small left-to-right delay
    <m.article {...inView} initial={instant ? false : "hidden"} variants={rise} custom={gridDelay(index)} className="group relative">
      <Link
        href={href}
        onClick={(e) => {
          if (press.current.fired) {
            e.preventDefault();
            press.current.fired = false;
            return;
          }
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // new tab / right-click stay native
          e.preventDefault();
          navigateWithTransition(router, href, imgRef.current);
        }}
        onPointerDown={startPress}
        onPointerUp={endPress}
        onPointerLeave={endPress}
        onPointerCancel={endPress}
        onContextMenu={(e) => press.current.fired && e.preventDefault()}
        className="block select-none"
      >
        <div ref={imgRef} className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-cream-deep">
          <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.035]">
            <SmartImage src={product.images[0]} alt={product.title} priority={priority} sizes={CARD_SIZES} className={cn(sold && "grayscale-[70%]")} />
          </div>
          {/* mouse users: the second photo fades in on hover */}
          {product.images[1] ? (
            <div className="pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:hover)]:block">
              <SmartImage src={product.images[1]} alt="" sizes={CARD_SIZES} />
            </div>
          ) : null}
          {sold ? (
            <span className="absolute inset-x-0 bottom-0 bg-night/85 py-2 text-center text-[14px] font-semibold text-ivory">{t("soldOut")}</span>
          ) : (
            // the hang tag
            <span className="tag absolute bottom-2.5 left-2.5 text-[15px] md:text-base">{rupees(product.pricePaise)}</span>
          )}
        </div>
        <div className="pt-2.5 pr-1">
          <p className="line-clamp-2 text-[15px] leading-snug font-medium">{product.title}</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[14px] text-ink-soft">
            {sold ? <span className="num text-[15px] font-bold text-ink">{rupees(product.pricePaise)}</span> : null}
            {off ? (
              <span className="num">
                <span className="line-through">{rupees(product.mrpPaise!)}</span> <span className="font-semibold text-leaf">{t("off", { n: off })}</span>
              </span>
            ) : null}
            {!sold && product.stock <= 3 ? <span className="font-semibold text-danger">{t("onlyLeft", { n: product.stock })}</span> : null}
          </p>
          {shop ? <p className="mt-0.5 truncate text-[14px] text-ink-soft">{shop.name} · {shop.city}</p> : null}
        </div>
      </Link>
      <HeartButton productId={product.id} className="absolute top-2 right-2" />
    </m.article>
  );
}

export function ProductGrid({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return <div className={cn("grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-5 md:gap-y-8", wide ? "md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6" : "md:grid-cols-3")}>{children}</div>;
}

export function ProductGridSkeleton({ n = 6, wide }: { n?: number; wide?: boolean }) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-5 md:gap-y-8", wide ? "md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6" : "md:grid-cols-3")} aria-busy="true">
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/5] rounded-[10px]" />
          <div className="space-y-2 pt-2.5">
            <div className="skeleton h-4 rounded" />
            <div className="skeleton h-4 w-1/2 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
