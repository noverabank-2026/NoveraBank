import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "whitespace-nowrap rounded-xl",
    "text-sm font-semibold",
    "transition-all duration-200",
    "focus-visible:outline-none",
    "focus-visible:ring-2",
    "focus-visible:ring-offset-2",
    "disabled:pointer-events-none",
    "disabled:cursor-not-allowed",
    "disabled:opacity-50",
    "[&_svg]:pointer-events-none",
    "[&_svg]:size-4",
    "[&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-[#0874EF] text-white",
          "shadow-sm shadow-blue-500/20",
          "hover:bg-[#0667D8]",
          "active:scale-[0.98]",
          "focus-visible:ring-[#0874EF]",
        ],

        secondary: [
          "bg-[#0B2850] text-white",
          "shadow-sm shadow-slate-900/20",
          "hover:bg-[#123661]",
          "active:scale-[0.98]",
          "focus-visible:ring-[#0B2850]",
        ],

        outline: [
          "border border-slate-300",
          "bg-white text-slate-800",
          "hover:border-slate-400",
          "hover:bg-slate-50",
          "active:scale-[0.98]",
          "focus-visible:ring-slate-400",
        ],

        ghost: [
          "bg-transparent text-slate-700",
          "hover:bg-slate-100",
          "hover:text-slate-950",
          "active:scale-[0.98]",
          "focus-visible:ring-slate-400",
        ],

        danger: [
          "bg-red-600 text-white",
          "shadow-sm shadow-red-500/20",
          "hover:bg-red-700",
          "active:scale-[0.98]",
          "focus-visible:ring-red-600",
        ],

        success: [
          "bg-emerald-600 text-white",
          "shadow-sm shadow-emerald-500/20",
          "hover:bg-emerald-700",
          "active:scale-[0.98]",
          "focus-visible:ring-emerald-600",
        ],

        link: [
          "h-auto rounded-none p-0",
          "bg-transparent text-[#0874EF]",
          "underline-offset-4",
          "hover:underline",
          "focus-visible:ring-[#0874EF]",
        ],
      },

      size: {
        sm: "h-9 rounded-lg px-3 text-xs",
        md: "h-11 px-5",
        lg: "h-13 px-6 text-base",
        icon: "size-11 p-0",
        iconSm: "size-9 rounded-lg p-0",
      },

      fullWidth: {
        true: "w-full",
        false: "",
      },
    },

    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  loadingText?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      type = "button",
      isLoading = false,
      loadingText,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          buttonVariants({
            variant,
            size,
            fullWidth,
          }),
          className,
        )}
        disabled={disabled || isLoading}
        aria-disabled={disabled || isLoading}
        aria-busy={isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <LoaderCircle
              className="animate-spin"
              aria-hidden="true"
            />

            <span>{loadingText ?? children}</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

export { Button, buttonVariants };