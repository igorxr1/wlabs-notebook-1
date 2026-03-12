"use client";

import { useState, useCallback } from "react";
import {
  PanelLeftClose,
  PanelLeft,
  Pen,
} from "lucide-react";
import { useWorkspaceStore } from "@/lib/store";
import { FileTree } from "@/components/file-tree";
import { EditorTabs } from "@/components/editor-tabs";
import { ExcalidrawEditor } from "@/components/excalidraw-editor";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

function WelcomeScreen() {
  const createFile = useWorkspaceStore((s) => s.createFile);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 text-muted-foreground">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-accent/50">
        <Pen className="h-10 w-10 text-orange-400" />
      </div>
      <div className="text-center">
        <h2 className="text-lg font-medium text-foreground">
          Wlabs Notebook
        </h2>
        <p className="mt-1 text-sm">
          Create a new page or folder to get started
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => createFile("Untitled", null)}
      >
        New Excalidraw Page
      </Button>
      <div className="mt-4 max-w-xs text-center text-xs text-muted-foreground/60">
        <p>Right-click in the explorer to create folders and pages.</p>
        <p className="mt-1">
          Use the icons at the top of the sidebar, or click the button above.
        </p>
      </div>
    </div>
  );
}

export function Workspace() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const activeTabId = useWorkspaceStore((s) => s.activeTabId);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startWidth = sidebarWidth;

      const onMouseMove = (ev: MouseEvent) => {
        const newWidth = Math.max(180, Math.min(500, startWidth + (ev.clientX - startX)));
        setSidebarWidth(newWidth);
      };

      const onMouseUp = () => {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    },
    [sidebarWidth],
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Activity Bar */}
      <div className="flex w-12 shrink-0 flex-col items-center border-r border-border/50 bg-muted/30 pt-2">
        <Tooltip>
          <TooltipTrigger
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:text-foreground",
              sidebarOpen && "border-l-2 border-foreground text-foreground",
            )}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-5 w-5" />
            ) : (
              <PanelLeft className="h-5 w-5" />
            )}
          </TooltipTrigger>
          <TooltipContent side="right">
            {sidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Sidebar */}
      {sidebarOpen && (
        <div
          className="relative shrink-0 border-r border-border/50 bg-[var(--sidebar-bg)]"
          style={{ width: sidebarWidth }}
        >
          <FileTree />
          {/* Resize handle */}
          <div
            className="absolute right-0 top-0 z-10 h-full w-1 cursor-col-resize hover:bg-primary/30"
            onMouseDown={handleMouseDown}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <EditorTabs />
        <div className="relative flex-1 overflow-hidden">
          {activeTabId ? (
            <ExcalidrawEditor key={activeTabId} fileId={activeTabId} />
          ) : (
            <WelcomeScreen />
          )}
        </div>
      </div>
    </div>
  );
}
