"use client";
import { m as motion } from "framer-motion";
import { ArrowRight, Camera, Eye, Package, ShoppingBag, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-chrome";
import { SectionHead } from "@/components/brand/ornaments";
import { useMarketQuery, useMarketState } from "@/components/market-state";
import { OrderCard } from "@/components/market/order-card";
import { useAuthed } from "@/components/providers";
import { WhatsAppIcon } from "@/components/results/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { Counter, PullToRefresh } from "@/components/ui/feedback";
import { Reveal, useTabEntry } from "@/components/ui/reveal";
import { useCreateStore } from "@/lib/client/create-store";
import { ensureShop } from "@/lib/client/ensure-shop";
import { enter, tap } from "@/lib/motion";


export default function SellerDashboard() {
  const t = useTranslations("seller");
  const th = useTranslations("home");
  const tn = useTranslations("nav");
  const router = useRouter();
  const reset = useCreateStore((s) => s.reset);
  const { market, profile } = useAuthed();
  const { lastOrderEvent } = useMarketState();
  const shop = useMarketQuery(() => ensureShop(market, profile), [market, profile.id], ["products"]);
  const s = shop.data;
  const products = useMarketQuery(() => (s ? market.listShopProducts(s.id) : Promise.resolve([])), [market, s?.id], ["products"]);
  const orders = useMarketQuery(() => (s ? market.listShopOrders(s.id) : Promise.resolve([])), [market, s?.id], ["orders"]);

  const today = new Date().toDateString();
  const todayOrders = (orders.data ?? []).filter((o) => new Date(o.createdAt).toDateString() === today).length;
  const waiting = (orders.data ?? []).filter((o) => o.status === "new").length;
  const views = (products.data ?? []).reduce((a, p) => a + p.views, 0);
  const wa = (products.data ?? []).reduce((a, p) => a + p.waClicks, 0);
  const ready = !!products.data && !!orders.data;
  const instant = useTabEntry();

  const stats = [
    { icon: ShoppingBag, label: t("todayOrders"), value: todayOrders, href: "/seller/orders" },
    { icon: Package, label: t("totalProducts"), value: products.data?.length ?? 0, href: "/seller/products" },
    { icon: Eye, label: t("views"), value: views, href: "/seller/products" },
    { icon: WhatsAppIcon, label: t("waClicks"), value: wa, href: "/seller/products" },
  ];

  return (
    <>
      <AppHeader side="seller" />
      <PullToRefresh
        onRefresh={async () => {
          products.reload();
          orders.reload();
        }}
      >
        <main className="mx-auto max-w-6xl px-4 lg:px-6">
          <div className="pt-1 lg:pt-4">
            <p className="anim-rise eyebrow">{tn("dashboard")}</p>
            <h1 className="display mt-2 text-[2.6rem] md:text-[3.6rem]">
              <span className="line-mask">
                <span className="anim-line" style={{ animationDelay: "60ms" }}>
                  {th("greeting", { name: profile.shopName })}
                </span>
              </span>
            </h1>
          </div>

          {waiting ? (
            <Link href="/seller/orders" className="anim-rise group relative mt-5 flex min-h-14 items-center gap-3 overflow-hidden rounded-[var(--radius-btn)] bg-ink px-5 text-cream transition-transform duration-150 active:scale-[0.99]">
              <span className="relative flex size-3">
                <span key={waiting} className="anim-ping absolute inline-flex size-full rounded-full bg-accent" aria-hidden />
                <span className="relative inline-flex size-3 rounded-full bg-accent" />
              </span>
              <span className="relative flex-1 text-[17px] font-semibold">
                <span className="num">{waiting}</span> · {t("newOrders")}
              </span>
              <ArrowRight className="size-5 transition-transform duration-300 ease-out group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ) : null}

          {/* the day's numbers, set like a ledger: big condensed figures between hairlines */}
          <div className="stagger mt-6 grid grid-cols-2 border-t-2 border-ink lg:grid-cols-4">
            {stats.map(({ icon: Icon, label, value, href }, i) => (
              <Link
                key={label}
                href={href}
                style={{ "--i": i } as React.CSSProperties}
                className="group flex min-h-32 flex-col justify-between border-b border-line p-4 transition-colors duration-150 odd:border-r hover:bg-paper lg:border-r lg:last:border-r-0 md:p-5"
              >
                <span className="flex items-center justify-between text-[14px] font-semibold text-ink-soft">
                  {label}
                  <Icon className="size-[18px] shrink-0 transition-colors group-hover:text-ink" aria-hidden />
                </span>
                <span className="num block text-[2.75rem] leading-none font-bold md:text-[3.4rem]">{ready ? <Counter value={value} /> : <span className="skeleton inline-block h-10 w-14 rounded" />}</span>
              </Link>
            ))}
          </div>

          <div className="lg:mt-6 lg:grid lg:grid-flow-dense lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
          {/* the one thing a seller comes here to do: a solid rani panel, with the
              before → after it produces shown right on it */}
          <motion.button
            type="button"
            variants={enter}
            initial={instant ? false : "hidden"}
            animate="show"
            custom={0.15}
            whileTap={tap}
            onClick={() => {
              reset();
              router.push("/seller/create/capture");
            }}
            className="group relative mt-6 flex w-full items-center gap-4 overflow-hidden rounded-[var(--radius-lux)] bg-accent p-5 text-left text-on-accent transition-colors duration-200 hover:bg-accent-dark lg:col-start-2 lg:mt-0 lg:flex-col lg:items-start lg:p-6"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-accent">
              <Camera className="size-7" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[1.75rem] leading-[1.05] lg:text-[2rem]">{t("makePhotos")}</span>
              <span className="mt-1 block text-[15px] text-white/80">{t("makePhotosHint")}</span>
            </span>
            <span className="hidden items-end gap-2 lg:flex" aria-hidden>
              <Image src="/samples/garments/kurta-women-pink.jpg" alt="" width={64} height={80} className="aspect-[4/5] w-16 rounded-md object-cover" />
              <ArrowRight className="mb-8 size-4 text-white/70 transition-transform duration-300 ease-out group-hover:translate-x-0.5" />
              <Image src="/samples/results/kurta-women-pink-1.jpg" alt="" width={96} height={120} className="aspect-[4/5] w-24 rounded-md object-cover" />
            </span>
            <ArrowRight className="size-6 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 lg:hidden" aria-hidden />
          </motion.button>

          <section className="mt-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0" aria-labelledby="ro">
            <SectionHead
              id="ro"
              title={t("recentOrders")}
              action={
                <Link href="/seller/orders" className="group inline-flex min-h-11 items-center gap-1 font-semibold">
                  <span className="link-draw">{t("seeOrders")}</span>
                  <ArrowRight className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5" aria-hidden />
                </Link>
              }
            />
            {!orders.data ? (
              <div className="skeleton h-28 rounded-[var(--radius-card)]" />
            ) : !orders.data.length ? (
              <p className="rounded-[var(--radius-card)] border border-dashed border-line p-8 text-center text-ink-soft">{t("noOrders")}</p>
            ) : (
              <div className="grid gap-3">
                {orders.data.slice(0, 5).map((o, i) => (
                  <Reveal key={o.id} variant="rise" delay={i * 0.05}>
                    <OrderCard order={o} href={`/seller/orders/${o.id}`} title={o.buyerName} index={i} highlight={lastOrderEvent?.type === "orders" && lastOrderEvent.orderId === o.id && o.status === "new"} />
                  </Reveal>
                ))}
              </div>
            )}
          </section>

          {s ? (
            <Reveal as="section" delay={0.1} className="card-lux mt-6 p-5 lg:col-start-2 lg:mt-0">
              <p className="eyebrow">{t("yourShop")}</p>
              <p className="mt-1 truncate font-display text-2xl leading-tight">{s.name}</p>
              <p className="mt-0.5 truncate text-[14px] text-ink-soft">/shop/{s.slug}</p>
              <div className="mt-4 grid gap-2 min-[440px]:grid-cols-2">
                <Button asChild variant="dark" size="sm">
                  <Link href="/seller/shop">
                    <Store aria-hidden />
                    {s.name.length > 14 ? s.name.slice(0, 13) + "…" : s.name}
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/market">
                    <Eye aria-hidden />
                    {t("buyerView")}
                  </Link>
                </Button>
              </div>
            </Reveal>
          ) : null}
          </div>
        </main>
      </PullToRefresh>
    </>
  );
}
