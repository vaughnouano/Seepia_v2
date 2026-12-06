"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const Checkbox = React.forwardRef<
  React.ComponentRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & {
    shape?: "square" | "circle";
  }
>(({ className, shape = "square", ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer shrink-0 bg-[#fcf0f4] border-[#99435c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef6890] disabled:cursor-not-allowed disabled:opacity-60 data-[state=checked]:bg-[#ef6890] data-[state=checked]:border-[#ef6890] data-[state=checked]:text-white transition-colors cursor-pointer flex items-center justify-center",
      shape === "circle" ? "size-[20px] rounded-full border-2" : "size-[24px] rounded-[4px] border",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
      <Check className={shape === "circle" ? "size-3.5 stroke-[3]" : "size-4 stroke-[3]"} />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
