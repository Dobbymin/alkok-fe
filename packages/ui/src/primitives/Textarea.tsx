import type { TextareaHTMLAttributes } from "react";
import { cn } from "@alkok/core";
import {
  fieldStateClassName,
  fieldSurfaceClassName,
  fieldTextClassName,
} from "./field-styles";

export const Textarea = ({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea
    className={cn(
      "flex min-h-24 w-full py-2 placeholder:text-muted-foreground",
      fieldSurfaceClassName,
      fieldTextClassName,
      fieldStateClassName,
      className,
    )}
    {...props}
  />
);
