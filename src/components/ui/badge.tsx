import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  tone = "default",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "promo" | "new" | "success" | "warning" | "neutral";
}) {
  const tones = {
    default: "bg-primary text-background",
    promo: "bg-[#d72e49] text-white",
    new: "bg-accent text-[#041b2b]",
    success: "bg-success/12 text-success",
    warning: "bg-warning/12 text-warning",
    neutral: "bg-surface-strong text-muted",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[.08em]",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
