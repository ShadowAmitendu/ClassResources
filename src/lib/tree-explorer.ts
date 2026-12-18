import * as React from "react";
import { toast } from "sonner";
import {
  CATEGORIES,
  downloadResourcesZip,
  loadSemesterIndex,
} from "@/lib/resources";
import type {
  CategoryId,
  ProgramId,
  ResourceFile,
  ResourceNode,
  SemesterData,
  SemesterId,
} from "@/types/resources";

export type CheckState = boolean | "indeterminate";

export type ProjectedNode =
  | {
      type: "file";
      file: ResourceFile;
      selected: boolean;
    }
  | {
      type: "dir";
      name: string;
      path: string;
      open: boolean;
      fileCount: number;
      nestedFilePaths: string[];
      checkState: CheckState;
      children: ProjectedNode[];
    };

export interface ProjectedCategory {
  id: CategoryId;
  title: string;
  icon: (typeof CATEGORIES)[number]["icon"];
  allFiles: ResourceFile[];
  allFilePaths: string[];
  checkState: CheckState;
  visibleNodes: ProjectedNode[];
}

function deriveCheckState(
  selectedCount: number,
  totalCount: number
): CheckState {
  if (totalCount === 0 || selectedCount === 0) return false;
  if (selectedCount === totalCount) return true;
  return "indeterminate";
}

function projectNodes(
  nodes: ResourceNode[],
  query: string,
  expandedPaths: Set<string>,
  selectedPaths: Set<string>
): {
  visible: ProjectedNode[];
  allFiles: ResourceFile[];
  selectedCount: number;
  hasMatch: boolean;
} {
  const visible: ProjectedNode[] = [];
  const allFiles: ResourceFile[] = [];
  let selectedCount = 0;
  let hasMatch = false;

  for (const node of nodes) {
    if (node.type === "file") {
      allFiles.push(node);
      const isSelected = selectedPaths.has(node.path);
      if (isSelected) selectedCount++;

      const matches = !query || node.name.toLowerCase().includes(query);
      if (matches) {
        hasMatch = true;
        visible.push({
          type: "file",
          file: node,
          selected: isSelected,
        });
      }
    } else if (node.type === "dir") {
      const childProj = projectNodes(
        node.children,
        query,
        expandedPaths,
        selectedPaths
      );
      allFiles.push(...childProj.allFiles);
      selectedCount += childProj.selectedCount;

      const nameMatches = !query || node.name.toLowerCase().includes(query);
      const dirMatches = !query || nameMatches || childProj.hasMatch;

      if (dirMatches) {
        hasMatch = true;
        const folderKey = node.path || node.name;
        const open = query
          ? childProj.hasMatch || expandedPaths.has(folderKey)
          : expandedPaths.has(folderKey);

        visible.push({
          type: "dir",
          name: node.name,
          path: folderKey,
          open,
          fileCount: childProj.allFiles.length,
          nestedFilePaths: childProj.allFiles.map((f) => f.path),
          checkState: deriveCheckState(
            childProj.selectedCount,
            childProj.allFiles.length
          ),
          children: childProj.visible,
        });
      }
    }
  }

  return { visible, allFiles, selectedCount, hasMatch };
}

function collectAllFolderPaths(data: SemesterData | null): string[] {
  if (!data) return [];
  const paths: string[] = [];
  const walk = (nodes: ResourceNode[]) => {
    for (const node of nodes) {
      if (node.type === "dir") {
        paths.push(node.path || node.name);
        walk(node.children);
      }
    }
  };
  for (const cat of CATEGORIES) {
    walk(data[cat.id] || []);
  }
  return paths;
}

export function projectSemesterTree(
  data: SemesterData | null,
  searchQuery: string,
  expandedPaths: Set<string>,
  selectedPaths: Set<string>
): {
  categories: ProjectedCategory[];
  allFiles: ResourceFile[];
} {
  if (!data) return { categories: [], allFiles: [] };

  const query = searchQuery.trim().toLowerCase();
  const categories: ProjectedCategory[] = [];
  const allFiles: ResourceFile[] = [];

  for (const cat of CATEGORIES) {
    const rawItems = data[cat.id] || [];
    const proj = projectNodes(rawItems, query, expandedPaths, selectedPaths);
    allFiles.push(...proj.allFiles);

    if (query && proj.visible.length === 0) {
      continue;
    }

    categories.push({
      id: cat.id,
      title: cat.title,
      icon: cat.icon,
      allFiles: proj.allFiles,
      allFilePaths: proj.allFiles.map((f) => f.path),
      checkState: deriveCheckState(proj.selectedCount, proj.allFiles.length),
      visibleNodes: proj.visible,
    });
  }

  return { categories, allFiles };
}

export function useResourceExplorer(
  program: ProgramId,
  semester: SemesterId,
  searchQuery: string
) {
  const [data, setData] = React.useState<SemesterData | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<boolean>(false);
  const [expandedPaths, setExpandedPaths] = React.useState<Set<string>>(
    () => new Set()
  );
  const [selectedPaths, setSelectedPaths] = React.useState<Set<string>>(
    () => new Set()
  );
  const [downloadingKey, setDownloadingKey] = React.useState<string | null>(
    null
  );

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setExpandedPaths(new Set());
    setSelectedPaths(new Set());

    loadSemesterIndex(program, semester)
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        console.error(err);
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [program, semester]);

  const allFolderPaths = React.useMemo(
    () => collectAllFolderPaths(data),
    [data]
  );

  const allExpanded =
    allFolderPaths.length > 0 &&
    allFolderPaths.every((p) => expandedPaths.has(p));

  const toggleFolder = React.useCallback((folderPath: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(folderPath)) next.delete(folderPath);
      else next.add(folderPath);
      return next;
    });
  }, []);

  const toggleExpandAll = React.useCallback(() => {
    setExpandedPaths((prev) => {
      const everyOpen =
        allFolderPaths.length > 0 && allFolderPaths.every((p) => prev.has(p));
      return everyOpen ? new Set() : new Set(allFolderPaths);
    });
  }, [allFolderPaths]);

  const toggleFiles = React.useCallback((paths: string[], select: boolean) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      for (const p of paths) {
        if (select) next.add(p);
        else next.delete(p);
      }
      return next;
    });
  }, []);

  const clearSelection = React.useCallback(() => {
    setSelectedPaths(new Set());
  }, []);

  const projection = React.useMemo(
    () => projectSemesterTree(data, searchQuery, expandedPaths, selectedPaths),
    [data, searchQuery, expandedPaths, selectedPaths]
  );

  const runZipDownload = React.useCallback(
    async (key: string, zipName: string, files: ResourceFile[], label?: string) => {
      if (downloadingKey) return;
      if (!files.length) {
        toast.info("Nothing to download");
        return;
      }
      setDownloadingKey(key);
      try {
        const ok = await downloadResourcesZip(zipName, files);
        if (ok) {
          toast.success(
            label ??
              `Downloaded ${files.length} file${files.length === 1 ? "" : "s"}`
          );
        }
      } catch (err) {
        console.error(err);
        toast.error("Error zipping files");
      } finally {
        setDownloadingKey(null);
      }
    },
    [downloadingKey]
  );

  const downloadSelection = React.useCallback(async () => {
    if (selectedPaths.size === 0) return;
    const files = projection.allFiles.filter((f) => selectedPaths.has(f.path));
    await runZipDownload(
      "selection",
      `selected_${program}_${semester}_sem.zip`,
      files
    );
  }, [projection.allFiles, selectedPaths, program, semester, runZipDownload]);

  const downloadCategory = React.useCallback(
    async (categoryId: CategoryId, files: ResourceFile[]) => {
      await runZipDownload(
        `cat:${categoryId}`,
        `${categoryId}_${semester}_sem.zip`,
        files,
        "Download ready"
      );
    },
    [semester, runZipDownload]
  );

  const downloadFolder = React.useCallback(
    async (folderName: string, filePaths: string[]) => {
      const pathSet = new Set(filePaths);
      const files = projection.allFiles.filter((f) => pathSet.has(f.path));
      const slug = folderName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
      await runZipDownload(
        `folder:${folderName}`,
        `${slug}_${semester}_sem.zip`,
        files,
        "Folder archive ready"
      );
    },
    [projection.allFiles, semester, runZipDownload]
  );

  return {
    data,
    loading,
    error,
    lastUpdated: data?.metadata?.lastUpdated,
    categories: projection.categories,
    totalFiles: projection.allFiles.length,
    allExpanded,
    selectedPaths,
    downloadingKey,
    toggleFolder,
    toggleExpandAll,
    toggleFiles,
    clearSelection,
    downloadSelection,
    downloadCategory,
    downloadFolder,
  };
}
