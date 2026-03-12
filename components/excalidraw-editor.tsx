"use client";

import { useCallback } from "react";
import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { ExcalidrawInitialDataState, ExcalidrawProps } from "@excalidraw/excalidraw/types";
import { useWorkspaceStore } from "@/lib/store";

const Excalidraw = dynamic(
  () => import("@excalidraw/excalidraw").then((mod) => mod.Excalidraw),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Loading Excalidraw...
      </div>
    ),
  },
) as ComponentType<ExcalidrawProps>;

export function ExcalidrawEditor({ fileId }: { fileId: string }) {
  const node = useWorkspaceStore((s) => s.nodes[fileId]);
  const updateExcalidrawData = useWorkspaceStore(
    (s) => s.updateExcalidrawData,
  );

  const onChange = useCallback<NonNullable<ExcalidrawProps["onChange"]>>(
    (elements, appState, files) => {
      updateExcalidrawData(fileId, { elements, appState, files });
    },
    [fileId, updateExcalidrawData],
  );

  const initialData = node?.excalidrawData
    ? ({
        elements: node.excalidrawData.elements,
        appState: node.excalidrawData.appState,
        files: node.excalidrawData.files,
      } satisfies ExcalidrawInitialDataState)
    : undefined;

  return (
    <div className="h-full w-full">
      <Excalidraw initialData={initialData} onChange={onChange} theme="dark" />
    </div>
  );
}
