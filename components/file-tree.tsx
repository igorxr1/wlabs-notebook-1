"use client";

import { useState, useRef, useEffect, type KeyboardEvent } from "react";
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FileIcon,
  Plus,
  FolderPlus,
  Trash2,
  Pencil,
} from "lucide-react";
import { useWorkspaceStore, type TreeNode } from "@/lib/store";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function InlineInput({
  defaultValue,
  onSubmit,
  onCancel,
  placeholder,
}: {
  defaultValue?: string;
  onSubmit: (value: string) => void;
  onCancel: () => void;
  placeholder?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const val = ref.current?.value.trim();
      if (val) onSubmit(val);
      else onCancel();
    }
    if (e.key === "Escape") onCancel();
  };

  return (
    <Input
      ref={ref}
      defaultValue={defaultValue}
      placeholder={placeholder}
      onKeyDown={handleKey}
      onBlur={() => {
        const val = ref.current?.value.trim();
        if (val) onSubmit(val);
        else onCancel();
      }}
      className="h-6 rounded-sm border-primary/50 bg-background px-1.5 py-0 text-xs"
    />
  );
}

function TreeItem({
  node,
  depth,
}: {
  node: TreeNode;
  depth: number;
}) {
  const {
    toggleFolder,
    openTab,
    activeTabId,
    createFolder,
    createFile,
    deleteNode,
    renameNode,
    getSortedChildren,
  } = useWorkspaceStore();

  const [creating, setCreating] = useState<"folder" | "file" | null>(null);
  const [renaming, setRenaming] = useState(false);

  const isFolder = node.type === "folder";
  const isActive = activeTabId === node.id;
  const children = isFolder ? getSortedChildren(node.id) : [];

  const handleClick = () => {
    if (isFolder) toggleFolder(node.id);
    else openTab(node.id);
  };

  const handleCreate = (type: "folder" | "file") => {
    if (isFolder && !node.expanded) toggleFolder(node.id);
    setCreating(type);
  };

  const handleCreateSubmit = (name: string) => {
    if (creating === "folder") createFolder(name, node.id);
    else createFile(name, node.id);
    setCreating(null);
  };

  const handleRenameSubmit = (name: string) => {
    renameNode(node.id, name);
    setRenaming(false);
  };

  return (
    <div>
      <ContextMenu>
        <ContextMenuTrigger>
          <div
            className={cn(
              "group flex cursor-pointer items-center gap-1 py-[3px] pr-2 text-[13px] hover:bg-accent/60",
              isActive && !isFolder && "bg-accent text-accent-foreground",
            )}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            onClick={handleClick}
          >
            {isFolder ? (
              <>
                {node.expanded ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                )}
                {node.expanded ? (
                  <FolderOpen className="h-4 w-4 shrink-0 text-sky-400" />
                ) : (
                  <Folder className="h-4 w-4 shrink-0 text-sky-400" />
                )}
              </>
            ) : (
              <>
                <span className="h-3.5 w-3.5 shrink-0" />
                <FileIcon className="h-4 w-4 shrink-0 text-orange-400" />
              </>
            )}
            {renaming ? (
              <InlineInput
                defaultValue={
                  isFolder ? node.name : node.name.replace(/\.excalidraw$/, "")
                }
                onSubmit={handleRenameSubmit}
                onCancel={() => setRenaming(false)}
              />
            ) : (
              <span className="truncate">{node.name}</span>
            )}
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          {isFolder && (
            <>
              <ContextMenuItem onClick={() => handleCreate("file")}>
                <Plus className="mr-2 h-4 w-4" />
                New Page
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleCreate("folder")}>
                <FolderPlus className="mr-2 h-4 w-4" />
                New Folder
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}
          <ContextMenuItem onClick={() => setRenaming(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Rename
          </ContextMenuItem>
          <ContextMenuItem
            onClick={() => deleteNode(node.id)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {isFolder && node.expanded && (
        <div>
          {children.map((child) => (
            <TreeItem key={child.id} node={child} depth={depth + 1} />
          ))}
          {creating && (
            <div
              className="flex items-center gap-1 py-[3px] pr-2"
              style={{ paddingLeft: `${(depth + 1) * 12 + 8}px` }}
            >
              <span className="h-3.5 w-3.5 shrink-0" />
              {creating === "folder" ? (
                <Folder className="h-4 w-4 shrink-0 text-sky-400" />
              ) : (
                <FileIcon className="h-4 w-4 shrink-0 text-orange-400" />
              )}
              <InlineInput
                placeholder={
                  creating === "folder" ? "Folder name" : "Page name"
                }
                onSubmit={handleCreateSubmit}
                onCancel={() => setCreating(null)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function FileTree() {
  const { rootIds, createFolder, createFile, getSortedChildren } =
    useWorkspaceStore();
  const [creating, setCreating] = useState<"folder" | "file" | null>(null);

  const rootChildren = getSortedChildren(null);

  const handleCreateSubmit = (name: string) => {
    if (creating === "folder") createFolder(name, null);
    else createFile(name, null);
    setCreating(null);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border/50 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Explorer
        </span>
        <div className="flex gap-1">
          <button
            onClick={() => setCreating("file")}
            className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            title="New Page"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => setCreating("folder")}
            className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            title="New Folder"
          >
            <FolderPlus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {rootChildren.map((node) => (
          <TreeItem key={node.id} node={node} depth={0} />
        ))}
        {creating && (
          <div className="flex items-center gap-1 py-[3px] pl-2 pr-2">
            <span className="h-3.5 w-3.5 shrink-0" />
            {creating === "folder" ? (
              <Folder className="h-4 w-4 shrink-0 text-sky-400" />
            ) : (
              <FileIcon className="h-4 w-4 shrink-0 text-orange-400" />
            )}
            <InlineInput
              placeholder={creating === "folder" ? "Folder name" : "Page name"}
              onSubmit={handleCreateSubmit}
              onCancel={() => setCreating(null)}
            />
          </div>
        )}

        {rootIds.length === 0 && !creating && (
          <div className="px-3 py-8 text-center text-xs text-muted-foreground">
            <p>No files yet.</p>
            <p className="mt-1">
              Click{" "}
              <button
                onClick={() => setCreating("file")}
                className="text-primary underline underline-offset-2"
              >
                + New Page
              </button>{" "}
              to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
