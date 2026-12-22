"use client";

import * as React from "react";
import * as ScrollAreaPrimitives from "@radix-ui/react-scroll-area";
import { cn } from "@/lib/utils";

const ScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitives.Root>
>(({ className, children, ...props }, ref) => (
  <ScrollAreaPrimitives.Root
    ref={ref}
    className={cn("relative overflow-hidden", className)}
    {...props}
  >
    <ScrollAreaPrimitives.Viewport className="h-full w-full rounded-[inherit]">
      {children}
    </ScrollAreaPrimitives.Viewport>
    <ScrollAreaPrimitives.ScrollAreaScrollbar orientation="vertical" className={cn("flex flex-col items-center h-full", className)} />
    <ScrollAreaPrimitives.ScrollAreaScrollbar orientation="horizontal" className={cn("flex flex-row items-center w-full", className)} />
    <ScrollAreaPrimitives.Corner />
  </ScrollAreaPrimitives.Root>
));
ScrollArea.displayName = ScrollAreaPrimitives.Root.displayName;

const ScrollBar = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitives.ScrollAreaScrollbar>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitives.ScrollAreaScrollbar>
>(({ className, orientation, ...props }, ref) => (
  <ScrollAreaPrimitives.ScrollAreaScrollbar
    ref={ref}
    orientation={orientation}
    className={cn(
      "flex touch-none select-none transition-colors",
      orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent p-[1px]",
      orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent p-[1px]",
      className
    )}
    {...props}
  >
    <ScrollAreaPrimitives.ScrollAreaThumb className={cn(
      "relative flex-1 rounded-full bg-slate-300/50 transition-colors hover:bg-slate-300/75",
      orientation === "vertical" && "min-h-20",
      orientation === "horizontal" && "min-w-20"
    )} />
  </ScrollAreaPrimitives.ScrollAreaScrollbar>
));
ScrollBar.displayName = ScrollAreaPrimitives.ScrollAreaScrollbar.displayName;

export { ScrollArea, ScrollBar };