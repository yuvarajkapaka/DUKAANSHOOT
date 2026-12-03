"use client";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import * as React from "react";
import { haptic } from "@/lib/client/effects";
import { cn } from "@/lib/utils";

/**
 * Buttons for shopkeepers: at least 48px tall, icon + label.
 *
 * Studio finish: flat faces, no gradients. Rani pink is the one primary action
 * on a screen; ink is the confident secondary; outline and ghost for the rest.
 * Pressing scales the face down a touch (transform only), with a 10ms haptic
 * on Android. Hover darkens rather than lifts.
 */
const buttonVariants = cva(
  "relative isolate inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-[var(--radius-btn)] font-semibold tracking-[-0.005em] transition-[transform,background-color,color,box-shadow,opacity] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-accent text-on-accent hover:bg-accent-dark",
        marigold: "bg-accent text-on-accent hover:bg-accent-dark",
        /** the haldi tag colour — reserved for money moments (buy credits, pay) */
        foil: "bg-haldi text-on-gold hover:brightness-95",
        dark: "bg-ink text-cream hover:bg-ink/88",
        outline: "bg-paper text-ink shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--fg)]",
        ghost: "text-ink hover:bg-ink/[0.06] active:bg-ink/[0.08]",
        /** a quiet secondary: a tint of ink, not of the brand colour */
        soft: "bg-ink/[0.06] text-ink hover:bg-ink/[0.1]",
        danger: "bg-paper text-danger shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-danger)_45%,transparent)] hover:bg-danger/[0.06]",
        whatsapp: "bg-whatsapp text-white hover:brightness-95",
      },
      size: {
        md: "min-h-12 px-5 text-base",
        lg: "min-h-14 px-6 text-[17px] [&_svg]:size-[22px]",
        xl: "min-h-16 px-6 text-xl [&_svg]:size-6",
        sm: "min-h-11 px-3.5 text-[15px] [&_svg]:size-[18px]",
        icon: "size-12",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, block, asChild, loading, children, disabled, onPointerDown, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, block }), className)}
        disabled={disabled || loading}
        onPointerDown={(e: React.PointerEvent<HTMLButtonElement>) => {
          haptic();
          onPointerDown?.(e);
        }}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {children}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
