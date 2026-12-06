import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-[42px] w-full rounded-[4px] bg-[#fcf0f4] border-0 border-b border-[#99435c] px-3.5 py-2 text-[16px] text-[#1b1b1b] placeholder:text-[#99435c]/45 transition-colors focus-visible:outline-none focus-visible:bg-[#faf0f3] focus-visible:border-b-2 focus-visible:border-[#ef6890] disabled:cursor-not-allowed disabled:opacity-70",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
