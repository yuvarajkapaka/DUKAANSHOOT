"use client";
import { m as motion } from "framer-motion";
import { enter } from "@/lib/motion";
import { Banknote, CreditCard, Home, ListChecks, Lock, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AppHeader, RequireAuth } from "@/components/app-chrome";
import { useMarketState } from "@/components/market-state";
import { useAuthed } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { DrawnCheck, useCelebrate } from "@/components/ui/celebration";
import { SmartImage } from "@/components/ui/smart-image";
import type { Address, Order } from "@/lib/market/types";
import { cn, rupees } from "@/lib/utils";
import { useCartGroups } from "@/components/market/use-cart-groups";

const input = "field";
/** a choice tile: 1px line at rest, a 2px ink frame when chosen */
const choice = (on: boolean) => cn("rounded-[var(--radius-card)] bg-paper transition-[box-shadow,transform] duration-150 active:scale-[0.98] disabled:opacity-40", on ? "is-selected" : "shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--fg)]");
/** numbered section heading: 01 Contact */
function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="mb-3 flex items-baseline gap-2.5 font-display text-2xl leading-tight">
      <span className="num text-base text-ink-soft">{String(n).padStart(2, "0")}</span>
      {children}
    </h2>
  );
}

function Placed({ orders }: { orders: Order[] }) {
  const t = useTranslations("checkout");
  useCelebrate();
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-md flex-col items-center justify-center px-6 text-center">
      <DrawnCheck />
      <motion.h1 variants={enter} initial="hidden" animate="show" custom={0.6} className="display mt-5 text-[2.6rem]">
        {t("placedTitle")}
      </motion.h1>
      <motion.p variants={enter} initial="hidden" animate="show" custom={0.72} className="mt-3 text-xl font-semibold">
        {orders.length === 1 ? t("placedTo", { shop: orders[0].shopName }) : t("placedToMany", { n: orders.length })}
      </motion.p>
      <motion.p variants={enter} initial="hidden" animate="show" custom={0.84} className="mt-2 text-ink-soft">
        {t("placedBody")}
      </motion.p>
      <div className="mt-8 grid w-full gap-3">
        <Button asChild size="lg">
          <Link href={orders.length === 1 ? `/account/orders/${orders[0].id}` : "/account/orders"}>
            <ListChecks aria-hidden />
            {t("track")}
          </Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/market">{t("continue")}</Link>
        </Button>
      </div>
    </main>
  );
}

function CheckoutInner() {
  const t = useTranslations("checkout");
  const tcart = useTranslations("cart");
  const router = useRouter();
  const { market, profile } = useAuthed();
  const { removeFromCart } = useMarketState();
  const { groups } = useCartGroups();
  const [name, setName] = useState(profile.name || profile.shopName || "");
  const [phone, setPhone] = useState((profile.phone ?? "").replace(/\D/g, "").slice(-10));
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addrId, setAddrId] = useState<string | "new">("new");
  const [addr, setAddr] = useState({ line1: "", city: profile.city ?? "", pincode: "" });
  const [modes, setModes] = useState<Record<string, "delivery" | "pickup">>({});
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<Order[] | null>(null);
  // the cart empties while orders are placed — don't treat that as "nothing to check out"
  const placing = useRef(false);

  useEffect(() => {
    market.listAddresses(profile.id).then((list) => {
      setAddresses(list);
      const d = list.find((a) => a.isDefault) ?? list[0];
      if (d) setAddrId(d.id);
    });
  }, [market, profile.id]);

  useEffect(() => {
    if (groups && !groups.length && !placed && !placing.current) router.replace("/cart");
  }, [groups, placed, router]);

  if (placed) return <Placed orders={placed} />;

  const modeFor = (shopId: string, delivery: string) => (delivery === "both" ? (modes[shopId] ?? "delivery") : (delivery as "delivery" | "pickup"));
  const needsAddress = (groups ?? []).some((g) => modeFor(g.shop.id, g.shop.delivery) === "delivery");
  const total = (groups ?? []).reduce((s, g) => s + g.totalPaise, 0);

  const place = async () => {
    if (!groups) return;
    if (!name.trim()) return toast.error(t("needName"));
    if (phone.replace(/\D/g, "").length < 10) return toast.error(t("needPhone"));
    let address: Order["address"] = null;
    if (needsAddress) {
      const saved = addresses.find((a) => a.id === addrId);
      if (saved) address = { name: saved.name, phone: saved.phone, line1: saved.line1, city: saved.city, pincode: saved.pincode };
      else {
        if (!addr.line1.trim() || !addr.city.trim() || !/^\d{6}$/.test(addr.pincode)) return toast.error(t("needAddress"));
        address = { name: name.trim(), phone, ...addr };
        await market.saveAddress(profile.id, { ...address, isDefault: !addresses.length });
      }
    }
    setBusy(true);
    placing.current = true;
    const done: Order[] = [];
    try {
      for (const g of groups) {
        const mode = modeFor(g.shop.id, g.shop.delivery);
        const order = await market.placeOrder(profile.id, {
          shopId: g.shop.id,
          items: g.lines.map((l) => ({ productId: l.product.id, size: l.item.size, qty: l.item.qty })),
          deliveryType: mode,
          address: mode === "delivery" ? address : null,
          buyerName: name.trim(),
          buyerPhone: phone,
          paymentMethod: mode === "delivery" ? "cod" : "pay_at_shop",
        });
        done.push(order);
        await removeFromCart(g.lines.map((l) => l.item.id));
      }
      window.scrollTo({ top: 0 });
      setPlaced(done);
    } catch (e) {
      const msg = (e as Error).message;
      const failed = groups[done.length];
      toast.error(msg === "OUT_OF_STOCK" || msg === "PRODUCT_UNAVAILABLE" ? t("outOfStock", { title: failed?.lines[0]?.product.title ?? "" }) : msg);
      if (done.length) setPlaced(done);
      else placing.current = false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AppHeader title={t("title")} back="/cart" />
      <main className="mx-auto max-w-6xl px-4 pb-40 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8 lg:px-6 lg:pb-10">
        <div>
        <section className="card-lux p-4 md:p-5">
          <Step n={1}>{t("contact")}</Step>
          <div className="grid gap-3">
            <label className="grid gap-1 font-semibold">
              {t("name")}
              <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </label>
            <label className="grid gap-1 font-semibold">
              {t("phone")}
              <input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" maxLength={14} />
            </label>
          </div>
        </section>

        {(groups ?? []).map((g) => {
          const mode = modeFor(g.shop.id, g.shop.delivery);
          return (
            <section key={g.shop.id} className="card-lux mt-4 p-4 md:p-5">
              <h2 className="mb-1 flex items-center gap-2 font-display text-2xl leading-tight">
                <Store className="size-5 shrink-0 text-ink-soft" aria-hidden />
                {g.shop.name}
              </h2>
              <p className="mb-4 text-[14px] text-ink-soft">
                {g.lines.map((l) => `${l.product.title} × ${l.item.qty}`).join(", ")} · <b className="num text-ink">{rupees(g.totalPaise)}</b>
              </p>
              <p className="mb-2 font-semibold">{t("delivery")}</p>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("delivery")}>
                {(["delivery", "pickup"] as const).map((m) => {
                  const allowed = g.shop.delivery === "both" || g.shop.delivery === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={mode === m}
                      disabled={!allowed}
                      onClick={() => setModes((x) => ({ ...x, [g.shop.id]: m }))}
                      className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-[15px] font-semibold", choice(mode === m))}
                    >
                      {m === "delivery" ? <Home className="size-5" aria-hidden /> : <Store className="size-5" aria-hidden />}
                      {m === "delivery" ? t("homeDelivery") : t("pickup")}
                    </button>
                  );
                })}
              </div>
              {g.shop.delivery !== "both" ? <p className="mt-2 text-[14px] text-ink-soft">{g.shop.delivery === "pickup" ? t("onlyPickup") : t("onlyDelivery")}</p> : null}
              <p className="mt-3 flex items-center gap-2 rounded-[var(--radius-btn)] bg-cream-deep px-3 py-2.5 text-[15px]">
                <Banknote className="size-5 text-leaf" aria-hidden />
                {t("payment")}: <b>{mode === "delivery" ? t("cod") : t("payAtShop")}</b>
              </p>
            </section>
          );
        })}

        {needsAddress ? (
          <section className="card-lux mt-4 p-4 md:p-5">
            <Step n={2}>{t("address")}</Step>
            {addresses.length ? (
              <div className="mb-3 grid gap-2" role="radiogroup" aria-label={t("savedAddresses")}>
                {addresses.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={addrId === a.id}
                    onClick={() => setAddrId(a.id)}
                    className={cn("p-3 text-left", choice(addrId === a.id))}
                  >
                    <p className="font-semibold">{a.name}</p>
                    <p className="text-[14px] text-ink-soft">
                      {a.line1}, {a.city} – {a.pincode}
                    </p>
                  </button>
                ))}
                <button type="button" role="radio" aria-checked={addrId === "new"} onClick={() => setAddrId("new")} className={cn("min-h-12 px-3 text-left font-semibold", choice(addrId === "new"))}>
                  + {t("newAddress")}
                </button>
              </div>
            ) : null}
            {addrId === "new" ? (
              <div className="grid gap-3">
                <label className="grid gap-1 font-semibold">
                  {t("line1")}
                  <input className={input} value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} autoComplete="street-address" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1 font-semibold">
                    {t("city")}
                    <input className={input} value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} autoComplete="address-level2" />
                  </label>
                  <label className="grid gap-1 font-semibold">
                    {t("pincode")}
                    <input className={input} value={addr.pincode} onChange={(e) => setAddr({ ...addr, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })} inputMode="numeric" autoComplete="postal-code" />
                  </label>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <section className="card-lux mt-4 p-4 md:p-5">
          <Step n={needsAddress ? 3 : 2}>{t("payment")}</Step>
          <div className="grid gap-2">
            <div className="is-selected flex min-h-14 items-center gap-3 rounded-[var(--radius-card)] bg-paper px-3 font-semibold">
              <Banknote className="size-6 text-leaf" aria-hidden />
              {t("cod")} / {t("payAtShop")}
            </div>
            <div className="flex min-h-14 items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-line px-3 text-ink-soft" aria-disabled="true">
              <CreditCard className="size-6" aria-hidden />
              {t("online")}
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-ink/[0.07] px-2 py-0.5 text-[12px] font-semibold">
                <Lock className="size-3" aria-hidden />
                {t("comingSoon")}
              </span>
            </div>
          </div>
        </section>
        </div>

        {/* desktop: sticky summary with the place-order button */}
        <aside className="card-lux sticky top-24 hidden p-5 lg:block">
          <h2 className="font-display text-2xl">{t("title")}</h2>
          <ul className="mt-3 grid gap-3">
            {(groups ?? []).flatMap((g) =>
              g.lines.map((l) => (
                <li key={l.item.id} className="flex items-center gap-3 text-[15px]">
                  <span className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-md bg-cream-deep">
                    <SmartImage src={l.product.images[0]} alt="" sizes="48px" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {l.product.title} × {l.item.qty}
                  </span>
                  <span className="num font-semibold">{rupees(l.product.pricePaise * l.item.qty)}</span>
                </li>
              )),
            )}
          </ul>
          <p className="mt-4 flex items-baseline justify-between border-t-2 border-ink pt-3">
            <span className="font-semibold">{tcart("total")}</span>
            <span className="num text-[2rem] leading-none font-bold">{rupees(total)}</span>
          </p>
          <Button size="lg" block className="mt-4" loading={busy} disabled={!groups?.length} onClick={place}>
            {busy ? t("placing") : (groups?.length ?? 0) > 1 ? t("placeN", { n: groups!.length, total: rupees(total) }) : t("place", { total: rupees(total) })}
          </Button>
        </aside>
      </main>

      <div className="fixed-bar z-20 px-4 pb-2 lg:hidden">
        <div className="dock mx-auto max-w-xl p-2">
          <Button size="lg" block loading={busy} disabled={!groups?.length} onClick={place}>
            {busy ? t("placing") : (groups?.length ?? 0) > 1 ? t("placeN", { n: groups!.length, total: rupees(total) }) : t("place", { total: rupees(total) })}
          </Button>
        </div>
      </div>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <CheckoutInner />
    </RequireAuth>
  );
}
