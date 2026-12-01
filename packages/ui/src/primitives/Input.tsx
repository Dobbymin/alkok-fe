import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@alkok/core";
import {
  fieldStateClassName,
  fieldSurfaceClassName,
  fieldTextClassName,
} from "./field-styles";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  inputSize?: "default" | "sm";
  startIcon?: ReactNode;
  wrapperClassName?: string;
}

export const Input = ({
  className,
  type = "text",
  inputSize = "default",
  startIcon,
  wrapperClassName,
  ...props
}: InputProps) => {
  if (startIcon) {
    return (
      <div
        className={cn(
          fieldSurfaceClassName,
          "flex w-full items-center gap-2 not-has-[:disabled]:hover:border-input-hover focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-ring not-has-[:disabled]:focus-within:border-ring has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[input[aria-invalid=true]]:border-destructive! has-[input[aria-invalid=true]]:focus-within:outline-destructive",
          inputSize === "sm" ? "h-8" : "h-10",
          wrapperClassName,
        )}
      >
        <span
          className="flex shrink-0 items-center text-muted-foreground"
          aria-hidden="true"
        >
          {startIcon}
        </span>
        <input
          type={type}
          className={cn(
            "h-full w-full min-w-0 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed",
            inputSize === "sm" ? "text-base sm:text-xs" : fieldTextClassName,
            className,
          )}
          {...props}
        />
      </div>
    );
  }

  return (
    <input
      type={type}
      className={cn(
        "flex w-full placeholder:text-muted-foreground",
        fieldSurfaceClassName,
        fieldStateClassName,
        inputSize === "sm" ? "h-8 text-base sm:text-xs" : ["h-10", fieldTextClassName],
        className,
        wrapperClassName,
      )}
      {...props}
    />
  );
};
