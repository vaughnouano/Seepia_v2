import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-[4px] bg-[#fcf0f4] border-0 border-b border-[#99435c] px-3.5 py-2 text-[15px] text-[#1b1b1b] placeholder:text-[#99435c]/45 focus-visible:outline-none focus-visible:border-b-2 focus-visible:border-[#ef6890] disabled:cursor-not-allowed disabled:opacity-70",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
