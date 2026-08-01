import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      hasError = false,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <input
        ref={ref}
        type={type}
        disabled={disabled}
        aria-invalid={hasError || undefined}
        className={cn(
          [
            "flex h-12 w-full",
            "rounded-xl border",
            "bg-white px-4 py-3",
            "text-sm text-slate-950",
            "shadow-sm shadow-slate-950/5",
            "transition-all duration-200",
            "placeholder:text-slate-400",
            "focus-visible:outline-none",
            "focus-visible:ring-2",
            "focus-visible:ring-offset-0",
            "disabled:cursor-not-allowed",
            "disabled:bg-slate-100",
            "disabled:text-slate-500",
            "disabled:opacity-70",
            "file:border-0",
            "file:bg-transparent",
            "file:text-sm",
            "file:font-medium",
          ],

          hasError
            ? [
                "border-red-500",
                "focus-visible:border-red-500",
                "focus-visible:ring-red-500/20",
              ]
            : [
                "border-slate-300",
                "hover:border-slate-400",
                "focus-visible:border-[#0874EF]",
                "focus-visible:ring-[#0874EF]/20",
              ],

          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";

export { Input };