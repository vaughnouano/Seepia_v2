import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-2 rounded-[16px] px-3 py-1 text-[14px] leading-[20px] tracking-[0.28px] italic transition-colors",
  {
    variants: {
      variant: {
        soft: "bg-[#fadae5] text-[#ef6890] font-semibold",
        hot: "bg-[#ef326a] text-white font-bold",
        darkDot: "bg-[#1b1b1b] text-[#fadae5] font-bold",
        outline: "border border-[#99435c] bg-[#fcf0f4] text-[#99435c] not-italic font-medium text-xs",
      },
    },
    defaultVariants: {
      variant: "soft",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
