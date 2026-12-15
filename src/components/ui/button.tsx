import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-pixel-body uppercase tracking-wider transition-transform active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-50 cursor-pointer border-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_-4px_0_#c8981e,inset_0_3px_0_#ffffff55] hover:-translate-y-0.5",
        teal:
          "bg-accent text-accent-foreground shadow-[inset_0_-4px_0_#3fa894,inset_0_3px_0_#ffffff55] hover:-translate-y-0.5",
        secondary:
          "bg-secondary text-secondary-foreground shadow-[inset_0_-4px_0_#1e162e,inset_0_3px_0_#ffffff22] hover:-translate-y-0.5",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[inset_0_-4px_0_#b8483e,inset_0_3px_0_#ffffff33] hover:-translate-y-0.5",
        outline:
          "border-2 border-border bg-card text-foreground hover:border-accent",
        ghost: "bg-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/60",
      },
      size: {
        default: "text-xl px-5 py-2.5",
        sm: "text-base px-3 py-1.5",
        lg: "text-2xl px-7 py-3.5",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  ),
);
Button.displayName = "Button";
