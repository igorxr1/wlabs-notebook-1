import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type {
  AppState,
  BinaryFiles,
  OrderedExcalidrawElement,
} from "@excalidraw/excalidraw/types";

export type ExcalidrawPageData = {
  elements: readonly OrderedExcalidrawElement[];
  appState: AppState;
  files: BinaryFiles;
};

export type TreeNode = {
  id: string;
  name: string;
  type: "folder" | "file";
  parentId: string | null;
  children: string[];
  expanded: boolean;
  excalidrawData?: ExcalidrawPageData;
};

type WorkspaceState = {
  nodes: Record<string, TreeNode>;
  rootIds: string[];
  openTabs: string[];
  activeTabId: string | null;

  createFolder: (name: string, parentId: string | null) => string;
  createFile: (name: string, parentId: string | null) => string;
  deleteNode: (id: string) => void;
  renameNode: (id: string, name: string) => void;
  toggleFolder: (id: string) => void;
  openTab: (id: string) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateExcalidrawData: (id: string, data: ExcalidrawPageData) => void;
  getSortedChildren: (parentId: string | null) => TreeNode[];
};

function collectDescendants(
  id: string,
  nodes: Record<string, TreeNode>,
): string[] {
  const node = nodes[id];
  if (!node) return [id];
  const ids = [id];
  for (const childId of node.children) {
    ids.push(...collectDescendants(childId, nodes));
  }
  return ids;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  nodes: {},
  rootIds: [],
  openTabs: [],
  activeTabId: null,

  createFolder: (name, parentId) => {
    const id = uuid();
    set((s) => {
      const node: TreeNode = {
        id,
        name,
        type: "folder",
        parentId,
        children: [],
        expanded: true,
      };
      const nodes = { ...s.nodes, [id]: node };
      let rootIds = s.rootIds;

      if (parentId && nodes[parentId]) {
        nodes[parentId] = {
          ...nodes[parentId],
          children: [...nodes[parentId].children, id],
          expanded: true,
        };
      } else {
        rootIds = [...rootIds, id];
      }

      return { nodes, rootIds };
    });
    return id;
  },

  createFile: (name, parentId) => {
    const id = uuid();
    set((s) => {
      const node: TreeNode = {
        id,
        name: name.endsWith(".excalidraw") ? name : `${name}.excalidraw`,
        type: "file",
        parentId,
        children: [],
        expanded: false,
      };
      const nodes = { ...s.nodes, [id]: node };
      let rootIds = s.rootIds;

      if (parentId && nodes[parentId]) {
        nodes[parentId] = {
          ...nodes[parentId],
          children: [...nodes[parentId].children, id],
          expanded: true,
        };
      } else {
        rootIds = [...rootIds, id];
      }

      return {
        nodes,
        rootIds,
        openTabs: [...s.openTabs, id],
        activeTabId: id,
      };
    });
    return id;
  },

  deleteNode: (id) => {
    set((s) => {
      const allIds = collectDescendants(id, s.nodes);
      const idSet = new Set(allIds);
      const node = s.nodes[id];
      if (!node) return s;

      const nodes = { ...s.nodes };
      for (const did of allIds) delete nodes[did];

      if (node.parentId && nodes[node.parentId]) {
        nodes[node.parentId] = {
          ...nodes[node.parentId],
          children: nodes[node.parentId].children.filter((c) => c !== id),
        };
      }

      const rootIds = s.rootIds.filter((r) => r !== id);
      const openTabs = s.openTabs.filter((t) => !idSet.has(t));
      const activeTabId =
        s.activeTabId && idSet.has(s.activeTabId)
          ? openTabs[openTabs.length - 1] ?? null
          : s.activeTabId;

      return { nodes, rootIds, openTabs, activeTabId };
    });
  },

  renameNode: (id, name) => {
    set((s) => {
      const node = s.nodes[id];
      if (!node) return s;
      const finalName =
        node.type === "file" && !name.endsWith(".excalidraw")
          ? `${name}.excalidraw`
          : name;
      return {
        nodes: { ...s.nodes, [id]: { ...node, name: finalName } },
      };
    });
  },

  toggleFolder: (id) => {
    set((s) => {
      const node = s.nodes[id];
      if (!node || node.type !== "folder") return s;
      return {
        nodes: { ...s.nodes, [id]: { ...node, expanded: !node.expanded } },
      };
    });
  },

  openTab: (id) => {
    set((s) => {
      const node = s.nodes[id];
      if (!node || node.type !== "file") return s;
      const openTabs = s.openTabs.includes(id)
        ? s.openTabs
        : [...s.openTabs, id];
      return { openTabs, activeTabId: id };
    });
  },

  closeTab: (id) => {
    set((s) => {
      const idx = s.openTabs.indexOf(id);
      const openTabs = s.openTabs.filter((t) => t !== id);
      let activeTabId = s.activeTabId;
      if (activeTabId === id) {
        activeTabId =
          openTabs[Math.min(idx, openTabs.length - 1)] ?? null;
      }
      return { openTabs, activeTabId };
    });
  },

  setActiveTab: (id) => set({ activeTabId: id }),

  updateExcalidrawData: (id, data) => {
    set((s) => {
      const node = s.nodes[id];
      if (!node) return s;
      return {
        nodes: { ...s.nodes, [id]: { ...node, excalidrawData: data } },
      };
    });
  },

  getSortedChildren: (parentId) => {
    const s = get();
    const ids = parentId ? s.nodes[parentId]?.children ?? [] : s.rootIds;
    const children = ids.map((id) => s.nodes[id]).filter(Boolean);
    return children.sort((a, b) => {
      if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  },
}));
