"use client";

import { Workspace } from "@/components/workspace";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function Home() {
  return (
    <TooltipProvider delay={200}>
      <Workspace />
    </TooltipProvider>
  );
}
