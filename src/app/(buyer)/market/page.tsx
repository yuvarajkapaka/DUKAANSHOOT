"use client";
import { ArrowRight, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/app-chrome";
import { SectionHead } from "@/components/brand/ornaments";
import { useMarketQuery } from "@/components/market-state";
import { ProductCard, ProductGrid, ProductGridSkeleton } from "@/components/market/product-card";
import { ShopLogo } from "@/components/market/shop-logo";
import { useSession } from "@/components/providers";
import { Chip } from "@/components/ui/chip";
import { EmptyState, ErrorState, PullToRefresh } from "@/components/ui/feedback";
import { RevealGroup, RevealItem } from "@/components/ui/reveal";
import { Sheet } from "@/components/ui/sheet";
import { CATEGORIES } from "@/lib/market/types";
import { cn } from "@/lib/utils";

const CITY_KEY = "ds_city";

/** a photograph for each category — the shop window */
const CATEGORY_PHOTO: Record<string, string> = {
  sarees: "p-red-kanjivaram-2",
  kurtas: "p-pink-kurti-1",
  men: "p-black-kurta-1",
  kids: "p-kids-yellow-frock-1",
  lehengas: "p-peach-lehenga-1",
  jewellery: "p-maroon-bridal-2",
};

export default function MarketHome() {
  const t = useTranslations("market");
  const tc = useTranslations("categories");
  const { market, profile } = useSession();
  const [city, setCity] = useState<string | null>(null);
  const [cityOpen, setCityOpen] = useState(false);

  useEffect(() => {
    setCity(localStorage.getItem(CITY_KEY) || profile?.city || null);
  }, [profile?.city]);

  const shops = useMarketQuery(() => market.listShops(), [market], ["products"]);
  const cities = useMarketQuery(() => market.listCities(), [market], ["products"]);
  const products = useMarketQuery(() => market.listProducts({ limit: 12 }), [market], ["products"]);
  const shopById = new Map((shops.data ?? []).map((s) => [s.id, s]));
  const nearShops = (shops.data ?? []).filter((s) => !city || s.city === city);

  const pickCity = (c: string | null) => {
    setCity(c);
    if (c) localStorage.setItem(CITY_KEY, c);
    else localStorage.removeItem(CITY_KEY);
    setCityOpen(false);
  };

  return (
    <>
      <AppHeader wide />
      <PullToRefresh
        onRefresh={async () => {
          shops.reload();
          products.reload();
          await new Promise((r) => setTimeout(r, 500));
        }}
      >
        <main className="mx-auto max-w-[1440px] px-4 pb-6 lg:px-6 lg:pt-2">
          {profile?.role === "seller" ? (
            <Link href="/seller" className="anim-rise mb-4 flex min-h-12 items-center justify-between gap-2 rounded-[var(--radius-btn)] bg-ink px-4 py-2 text-[15px] font-semibold text-cream">
              {t("sellerView")}
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                {t("backToShop")}
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
          ) : null}

          {/* hero: no panel, no picture behind it — the headline is the hero */}
          <section className="grid gap-7 pt-2 lg:grid-cols-12 lg:gap-10 lg:pt-6">
            <div className="lg:col-span-5 lg:flex lg:flex-col lg:justify-end">
              <p className="anim-rise text-lg text-ink-soft">{t("hello", { name: profile?.name ? `, ${profile.name.split(" ")[0]}` : "" })}</p>
              <h1 className="display mt-2 text-[3.2rem] md:text-[4.5rem] xl:text-[5.5rem]">
                <span className="line-mask">
                  <span className="anim-line" style={{ animationDelay: "60ms" }}>
                    {t("heroTitle")}
                  </span>
                </span>
              </h1>
              <p className="anim-rise mt-4 max-w-sm text-[17px] text-ink-soft" style={{ animationDelay: "260ms" }}>
                {t("heroBody")}
              </p>
              <div className="anim-rise mt-5 flex items-center gap-2.5" style={{ animationDelay: "340ms" }}>
                <Link
                  href="/search?sort=new"
                  className="group inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-btn)] bg-accent px-5 font-semibold text-on-accent transition-[background-color,transform] duration-150 hover:bg-accent-dark active:scale-[0.97]"
                >
                  {t("shopNow")}
                  <ArrowRight className="size-[18px] transition-transform duration-300 ease-out group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </div>
            </div>

            {/* the shop window: one photograph per category, uncovered left to right.
                Above the fold, so the wipe is CSS: it plays before any JS arrives. */}
            <nav
              aria-label={tc("all")}
              className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 lg:col-span-7 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0"
            >
              {CATEGORIES.map((c, i) => (
                <Link key={c} href={`/search?category=${c}`} className="group w-[38vw] max-w-44 shrink-0 snap-start lg:w-auto lg:max-w-none">
                  <span className="anim-wipe relative block aspect-[4/5] overflow-hidden rounded-[10px] bg-cream-deep lg:aspect-[3/2]" style={{ animationDelay: `${150 + i * 70}ms` }}>
                    <Image
                      src={`/samples/market/${CATEGORY_PHOTO[c]}.jpg`}
                      alt=""
                      fill
                      sizes="(max-width: 1023px) 40vw, 300px"
                      className="object-cover object-[50%_22%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="mt-2 flex items-center gap-2">
                    <span aria-hidden className={cn(`tile tile-${c}`, "size-2.5 shrink-0 rounded-full")} />
                    <span className="font-display text-lg leading-none">{tc(c)}</span>
                  </span>
                </Link>
              ))}
            </nav>
          </section>

          {/* shops near you */}
          <section className="mt-12 md:mt-16" aria-labelledby="shops-h">
            <SectionHead
              id="shops-h"
              title={city ? t("shopsIn", { city }) : t("shopsNear")}
              action={
                <button
                  type="button"
                  onClick={() => setCityOpen(true)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 font-semibold shadow-[inset_0_0_0_1px_var(--line)] transition-[box-shadow,transform] duration-150 hover:shadow-[inset_0_0_0_1px_var(--fg)] active:scale-[0.97]"
                >
                  <MapPin className="size-4" aria-hidden />
                  {city ?? t("allCities")}
                </button>
              }
            />
            {shops.error ? (
              <ErrorState onRetry={shops.reload} />
            ) : !shops.data ? (
              <div className="flex gap-3 overflow-hidden">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton h-[78px] w-60 shrink-0 rounded-[var(--radius-card)]" />
                ))}
              </div>
            ) : (
              // keyed by city so a new city's shops get their own entrance
              <RevealGroup key={city ?? "all"} className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pt-1 pb-3">
                {(nearShops.length ? nearShops : shops.data).map((s) => (
                  <RevealItem key={s.id} className="shrink-0">
                  <Link
                    href={`/shop/${s.slug}`}
                    className="card-lux flex w-60 items-center gap-3 p-3 transition-[box-shadow,transform] duration-200 hover:shadow-[0_0_0_1px_var(--fg)] active:scale-[0.98]"
                  >
                    <ShopLogo shop={s} size={52} />
                    <span className="min-w-0">
                      <span className="block truncate font-display text-xl leading-tight">{s.name}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-[14px] text-ink-soft">
                        <MapPin className="size-3.5" aria-hidden />
                        {s.city}
                      </span>
                    </span>
                  </Link>
                  </RevealItem>
                ))}
              </RevealGroup>
            )}
          </section>

          {/* new arrivals */}
          <section className="mt-12 md:mt-16" aria-labelledby="new-h">
            <SectionHead
              id="new-h"
              title={t("newArrivals")}
              action={
                <Link href="/search?sort=new" className="group inline-flex min-h-11 items-center gap-1 font-semibold">
                  <span className="link-draw">{t("seeAll")}</span>
                  <ArrowRight className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5" aria-hidden />
                </Link>
              }
            />
            {products.error ? (
              <ErrorState onRetry={products.reload} />
            ) : !products.data ? (
              <ProductGridSkeleton wide />
            ) : !products.data.length ? (
              <EmptyState title={t("noProducts")} body={t("noProductsBody")} />
            ) : (
              <ProductGrid wide>
                {products.data.map((p, i) => (
                  <ProductCard key={p.id} product={p} shop={shopById.get(p.shopId)} index={i} priority={i < 2} />
                ))}
              </ProductGrid>
            )}
          </section>
        </main>
      </PullToRefresh>

      <Sheet open={cityOpen} onOpenChange={setCityOpen} title={t("chooseCity")}>
        <div className="flex flex-wrap gap-2.5 pb-6" role="radiogroup" aria-label={t("chooseCity")}>
          <Chip selected={!city} onClick={() => pickCity(null)}>
            {t("allCities")}
          </Chip>
          {(cities.data ?? []).map((c) => (
            <Chip key={c} selected={city === c} onClick={() => pickCity(c)}>
              {c}
            </Chip>
          ))}
        </div>
      </Sheet>
    </>
  );
}
