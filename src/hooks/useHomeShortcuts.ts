import * as React from "react";
import { SEMESTERS } from "@/lib/resources";
import { isEditableElement } from "@/lib/utils";
import type { ProgramId, SemesterId } from "@/types/resources";

interface UseHomeShortcutsOptions {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  previewOpen: boolean;
  program: ProgramId;
  selectedCount: number;
  downloadingKey: string | null;
  onSearchChange: (q: string) => void;
  onClearSelection: () => void;
  onToggleExpandAll: () => void;
  onDownloadSelection: () => void;
  onUpdateParams: (next: { program?: ProgramId; sem?: SemesterId; q?: string }) => void;
}

export function useHomeShortcuts({
  searchInputRef,
  searchQuery,
  previewOpen,
  program,
  selectedCount,
  downloadingKey,
  onSearchChange,
  onClearSelection,
  onToggleExpandAll,
  onDownloadSelection,
  onUpdateParams,
}: UseHomeShortcutsOptions) {
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (previewOpen) return;

      if (e.key === "Escape") {
        if (document.activeElement === searchInputRef.current) {
          if (searchQuery) {
            onSearchChange("");
          } else {
            searchInputRef.current?.blur();
          }
          return;
        }
        if (searchQuery) {
          onSearchChange("");
          return;
        }
        if (selectedCount > 0) {
          onClearSelection();
        }
        return;
      }

      if (isEditableElement(e.target) || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === "e") {
        e.preventDefault();
        onToggleExpandAll();
        return;
      }

      if (lower === "p") {
        e.preventDefault();
        onUpdateParams({ program: program === "bca" ? "bba" : "bca", q: "" });
        return;
      }

      if (lower === "d" && selectedCount > 0 && !downloadingKey) {
        e.preventDefault();
        onDownloadSelection();
        return;
      }

      const semIndex = Number(e.key) - 1;
      if (semIndex >= 0 && semIndex < SEMESTERS.length) {
        e.preventDefault();
        onUpdateParams({ sem: SEMESTERS[semIndex].id, q: "" });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    searchInputRef,
    searchQuery,
    previewOpen,
    program,
    selectedCount,
    downloadingKey,
    onSearchChange,
    onClearSelection,
    onToggleExpandAll,
    onDownloadSelection,
    onUpdateParams,
  ]);
}
