"use client";
import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import type { Order } from "@/lib/market/types";
import { cn, rupees } from "@/lib/utils";
import { SmartImage } from "../ui/smart-image";

export const STATUS_TONE: Record<Order["status"], string> = {
  // new orders need the seller: the one loud state. In progress = ink, done = leaf.
  new: "bg-accent text-on-accent",
  accepted: "bg-ink/[0.07] text-ink",
  packed: "bg-ink/[0.07] text-ink",
  shipped: "bg-ink/[0.07] text-ink",
  ready: "bg-ink/[0.07] text-ink",
  delivered: "bg-leaf/12 text-leaf",
  rejected: "bg-danger/10 text-danger",
  cancelled: "bg-ink/[0.05] text-ink-soft",
};

export function StatusPill({ status }: { status: Order["status"] }) {
  const t = useTranslations("status");
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[13px] font-semibold", STATUS_TONE[status])}>{t(status)}</span>;
}

export function useOrderDate() {
  const locale = useLocale();
  const fmt = new Intl.DateTimeFormat(locale === "en" ? "en-IN" : `${locale}-IN`, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  return (iso: string) => fmt.format(new Date(iso));
}

export function OrderCard({ order, href, title, index = 0, highlight }: { order: Order; href: string; title: string; index?: number; highlight?: boolean }) {
  const t = useTranslations("orders");
  const date = useOrderDate();
  return (
    <Link
      href={href}
      style={{ "--i": index } as React.CSSProperties}
      className={cn(
        "card-lux block p-3.5 transition-[transform,box-shadow] duration-150 hover:shadow-[0_0_0_1px_var(--fg)] active:scale-[0.98]",
        highlight && "shadow-[0_0_0_2px_var(--accent)]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold">{title}</p>
          <p className="text-sm text-ink-soft">
            {order.code} · {date(order.createdAt)}
          </p>
        </div>
        <StatusPill status={order.status} />
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="flex -space-x-3">
          {order.items.slice(0, 3).map((it) => (
            <span key={it.id} className="relative block aspect-[4/5] w-11 overflow-hidden rounded-md bg-cream-deep ring-2 ring-paper">
              <SmartImage src={it.image} alt="" sizes="48px" />
            </span>
          ))}
        </div>
        <p className="min-w-0 flex-1 truncate text-sm text-ink-soft">{t("items", { count: order.items.reduce((s, i) => s + i.qty, 0) })}</p>
        <p className="num text-lg font-bold">{rupees(order.totalPaise)}</p>
        <ChevronRight className="size-5 text-ink-soft" aria-hidden />
      </div>
    </Link>
  );
}
