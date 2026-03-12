"use client";

import { X, FileIcon } from "lucide-react";
import { useWorkspaceStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

export function EditorTabs() {
  const { openTabs, activeTabId, nodes, setActiveTab, closeTab } =
    useWorkspaceStore();

  if (openTabs.length === 0) return null;

  return (
    <ScrollArea className="w-full border-b border-border/50 bg-[var(--tabs-bg)]">
      <div className="flex h-[35px]">
        {openTabs.map((id) => {
          const node = nodes[id];
          if (!node) return null;
          const isActive = id === activeTabId;
          return (
            <div
              key={id}
              className={cn(
                "group flex shrink-0 cursor-pointer items-center gap-1.5 border-r border-border/30 px-3 text-[13px]",
                isActive
                  ? "bg-background text-foreground"
                  : "bg-muted/30 text-muted-foreground hover:bg-muted/50",
              )}
              onClick={() => setActiveTab(id)}
            >
              <FileIcon className="h-3.5 w-3.5 shrink-0 text-orange-400" />
              <span className="max-w-[120px] truncate">{node.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(id);
                }}
                className={cn(
                  "ml-1 rounded p-0.5 hover:bg-accent",
                  isActive
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100",
                )}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
