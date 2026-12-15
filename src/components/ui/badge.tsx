import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "teal" | "green" | "destructive" | "secondary";
}) {
  const styles = {
    default: "bg-primary text-primary-foreground",
    teal: "bg-accent text-accent-foreground",
    green: "bg-[#6edc8c] text-[#171226]",
    destructive: "bg-destructive text-destructive-foreground",
    secondary: "bg-secondary text-foreground border border-border",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 text-base uppercase tracking-wider",
        styles,
        className,
      )}
      {...props}
    />
  );
}
