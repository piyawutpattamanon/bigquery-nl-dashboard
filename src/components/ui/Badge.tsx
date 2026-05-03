import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "accent" | "muted";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  const variants: Record<Variant, string> = {
    default: "bg-slate-100 text-slate-700",
    accent: "bg-indigo-50 text-indigo-700 border border-indigo-100",
    muted: "bg-slate-50 text-slate-500 border border-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
