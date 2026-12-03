"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, m as motion } from "framer-motion";
import { DUR, EASE, scrim, spring } from "@/lib/motion";
import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMarketState } from "../market-state";
import { useSession } from "../providers";
import { Button } from "../ui/button";
import { SmartImage } from "../ui/smart-image";
import { rupees } from "@/lib/utils";
import { useCartGroups } from "./use-cart-groups";

/** Desktop: the cart slides in from the right instead of leaving the page. */
export function CartDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const router = useRouter();
  const { profile } = useSession();
  const { removeFromCart } = useMarketState();
  const { groups } = useCartGroups();
  const total = (groups ?? []).reduce((s, g) => s + g.totalPaise, 0);
  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-50 bg-night/40" variants={scrim} initial="hidden" animate="show" exit="exit" />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <motion.aside
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-cream shadow-[var(--shadow-e3)] outline-none"
                initial={{ x: "100%" }}
                animate={{ x: 0, transition: spring.snappy }}
                exit={{ x: "100%", transition: { duration: DUR.normal, ease: EASE.in } }}
              >
                <div className="flex items-center justify-between border-b border-line px-5 py-4">
                  <Dialog.Title className="flex items-center gap-2 font-display text-2xl">
                    <ShoppingBag className="size-6 text-ink-soft" aria-hidden />
                    {t("title")}
                  </Dialog.Title>
                  <Dialog.Description className="sr-only">{t("separate")}</Dialog.Description>
                  <Dialog.Close className="-mr-2 inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-ink/[0.06]" aria-label={tc("close")}>
                    <X className="size-6" aria-hidden />
                  </Dialog.Close>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {!groups ? (
                    <div className="skeleton h-32 rounded-[var(--radius-card)]" />
                  ) : !groups.length ? (
                    <p className="py-10 text-center text-ink-soft">{t("empty")}</p>
                  ) : (
                    groups.map((g) => (
                      <section key={g.shop.id} className="mb-4">
                        <h3 className="mb-2 text-[15px] font-semibold text-ink-soft">{t("fromShop", { shop: g.shop.name })}</h3>
                        <ul className="grid gap-3">
                          {g.lines.map(({ item, product }) => (
                            <li key={item.id} className="card-lux flex gap-3 p-2.5">
                              <span className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-md bg-cream-deep">
                                <SmartImage src={product.images[0]} alt="" sizes="64px" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="line-clamp-2 text-[15px] font-medium">{product.title}</span>
                                <span className="block text-[14px] text-ink-soft">
                                  {item.size} × {item.qty}
                                </span>
                                <span className="num block text-lg font-bold">{rupees(product.pricePaise * item.qty)}</span>
                              </span>
                              <button type="button" onClick={() => removeFromCart([item.id])} className="flex size-11 shrink-0 items-center justify-center self-start rounded-full text-danger transition-colors hover:bg-danger/10" aria-label={t("remove")} title={t("remove")}>
                                <Trash2 className="size-5" aria-hidden />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))
                  )}
                </div>
                {groups?.length ? (
                  <div className="safe-bottom grid gap-2 border-t border-line px-5 pt-4">
                    <p className="flex items-baseline justify-between">
                      <span className="font-semibold">{t("total")}</span>
                      <span className="num text-[1.75rem] leading-none font-bold">{rupees(total)}</span>
                    </p>
                    <Button size="lg" onClick={() => go(profile ? "/checkout" : "/login?next=/checkout")}>
                      {t("checkout")}
                      <ArrowRight aria-hidden />
                    </Button>
                    <Button asChild variant="ghost">
                      <Link href="/cart" onClick={() => onOpenChange(false)}>
                        {t("title")} →
                      </Link>
                    </Button>
                  </div>
                ) : null}
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
