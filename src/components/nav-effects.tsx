"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * - data-side="seller|buyer" on <html>: marks which side of the app is showing
 * - data-nav="back|forward|tab": back navigation slides pages in from the left;
 *   a tap on the main navigation (tab bar, sidebar, top navbar) is a "tab" switch,
 *   which skips every entrance animation — top-level screens are visited dozens of
 *   times a day and should appear instantly, like a native app's tabs.
 */
export function NavEffects() {
  const path = usePathname();
  useEffect(() => {
    const seller = path.startsWith("/seller");
    document.documentElement.dataset.side = seller ? "seller" : "buyer";
  }, [path]);
  useEffect(() => {
    const root = document.documentElement;
    const onPop = () => {
      root.dataset.nav = "back";
    };
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("[data-tabnav] a")) root.dataset.nav = "tab";
      else if (el.closest("a,button")) root.dataset.nav = "forward";
    };
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
