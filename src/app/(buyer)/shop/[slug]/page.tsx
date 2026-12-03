"use client";
import { MapPin, Share2, Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { AppHeader } from "@/components/app-chrome";
import { SectionHead } from "@/components/brand/ornaments";
import { useMarketQuery } from "@/components/market-state";
import { ProductCard, ProductGrid, ProductGridSkeleton } from "@/components/market/product-card";
import { ShopLogo } from "@/components/market/shop-logo";
import { useSession } from "@/components/providers";
import { WhatsAppIcon } from "@/components/results/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";

export default function ShopPage() {
  const { slug } = useParams<{ slug: string }>();
  const t = useTranslations("shop");
  const tp = useTranslations("product");
  const tm = useTranslations("market");
  const ts = useTranslations("shopSettings");
  const { market } = useSession();
  const shop = useMarketQuery(() => market.getShopBySlug(slug), [market, slug], ["products"]);
  const s = shop.data;
  const products = useMarketQuery(() => (s ? market.listProducts({ shopId: s.id }) : Promise.resolve([])), [market, s?.id], ["products"]);

  if (shop.data === null) {
    return (
      <>
        <AppHeader back="/market" />
        <EmptyState title={t("notFound")} action={<Button asChild><Link href="/market">{tm("seeAll")}</Link></Button>} />
      </>
    );
  }

  const share = async () => {
    if (!s) return;
    const url = `${location.origin}/shop/${s.slug}`;
    const text = ts("shareText", { shop: s.name, url });
    if (navigator.share) await navigator.share({ title: s.name, text, url }).catch(() => {});
    else {
      await navigator.clipboard.writeText(url).catch(() => {});
      toast.success(ts("copied"));
    }
  };

  return (
    <>
      <AppHeader back={true} wide />
      <main className="mx-auto max-w-6xl px-4 pb-8 lg:px-6">
        {!s ? (
          <div className="skeleton h-44 rounded-[var(--radius-card)]" />
        ) : (
          // the shop's own front page: its name set like a signboard, no card around it
          <section className="pt-2 md:flex md:items-end md:justify-between md:gap-8">
            <div className="flex items-center gap-4 md:gap-5">
              <ShopLogo shop={s} size={80} className="anim-pop" />
              <div className="min-w-0">
                <h1 className="display line-mask text-[2.6rem] md:text-[3.6rem]">
                  <span className="anim-line" style={{ animationDelay: "80ms" }}>
                    {s.name}
                  </span>
                </h1>
                <p className="anim-rise mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink-soft" style={{ animationDelay: "200ms" }}>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-4" aria-hidden />
                    {s.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck className="size-4" aria-hidden />
                    {s.delivery === "both" ? tp("both") : s.delivery === "pickup" ? tp("pickup") : tp("delivery")}
                  </span>
                </p>
              </div>
            </div>
            <div className="anim-rise mt-5 grid grid-cols-2 gap-2 md:mt-0 md:w-[380px] md:shrink-0" style={{ animationDelay: "260ms" }}>
              <Button variant="whatsapp" size="sm" onClick={() => window.open(`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`, "_blank", "noopener")}>
                <WhatsAppIcon className="size-5" />
                {t("chat")}
              </Button>
              <Button variant="outline" size="sm" onClick={share}>
                <Share2 aria-hidden />
                {t("share")}
              </Button>
            </div>
          </section>
        )}

        <SectionHead className="mt-10" title={t("products")} eyebrow={products.data ? tm("products", { count: products.data.length }) : undefined} />
        {!products.data ? (
          <ProductGridSkeleton wide />
        ) : !products.data.length ? (
          <EmptyState title={t("empty")} />
        ) : (
          <ProductGrid wide>
            {products.data.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} priority={i < 2} />
            ))}
          </ProductGrid>
        )}
      </main>
    </>
  );
}
