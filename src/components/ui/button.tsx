import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[8px] font-medium transition-all disabled:pointer-events-none disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef6890] focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        seepia:
          "bg-gradient-to-b from-[#ef6890] to-[#bf5373] border-2 border-[#ef6890] text-white shadow-[3px_6px_0px_0px_#803d50] hover:brightness-105 active:translate-y-[2px] active:shadow-[1px_3px_0px_0px_#803d50]",
        seepiaOutline:
          "bg-[#fcf0f4] border border-[#99435c] text-[#99435c] shadow-[3px_6px_0px_0px_#ef6890] hover:bg-[#fadae5]/60 active:translate-y-[2px] active:shadow-[1px_3px_0px_0px_#ef6890]",
        seepiaFlat:
          "bg-gradient-to-b from-[#ef6890] to-[#bf5373] border-2 border-[#ef6890] text-white hover:brightness-105",
        seepiaFlatOutline:
          "bg-[#fffefe] border border-[#99435c] text-[#99435c] hover:bg-[#fcf0f4]",
        destructive:
          "bg-[#ef326a] text-white border-2 border-[#ef326a] shadow-[2px_4px_0px_0px_#803d50] hover:brightness-105 active:translate-y-[1px]",
        ghost: "hover:bg-[#fcf0f4] text-[#99435c]",
        link: "text-[#ef6890] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6 py-2 text-base",
        sm: "h-9 px-3.5 py-1.5 text-sm",
        lg: "h-14 px-10 py-3 text-xl",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "seepia",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
