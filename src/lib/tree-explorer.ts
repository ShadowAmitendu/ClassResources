import * as React from "react";
import { toast } from "sonner";
import {
  CATEGORIES,
  SEMESTERS,
  downloadResourcesZip,
  flattenFiles,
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

function normalizeForSearch(text: string): string {
  return text.toLowerCase().replace(/[_.\-/]+/g, " ");
}

export function tokenizeSearchQuery(searchQuery: string): string[] {
  return normalizeForSearch(searchQuery)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function matchesTokens(tokens: string[], ...candidates: string[]): boolean {
  if (tokens.length === 0) return true;
  const rawJoined = candidates.join(" ").toLowerCase();
  const normJoined = normalizeForSearch(rawJoined);
  return tokens.every(
    (token) => normJoined.includes(token) || rawJoined.includes(token)
  );
}

function projectNodes(
  nodes: ResourceNode[],
  tokens: string[],
  categoryTitle: string,
  expandedPaths: Set<string>,
  selectedPaths: Set<string>,
  parentMatched = false
): {
  visible: ProjectedNode[];
  allFiles: ResourceFile[];
  selectedCount: number;
  hasMatch: boolean;
  matchCount: number;
} {
  const visible: ProjectedNode[] = [];
  const allFiles: ResourceFile[] = [];
  let selectedCount = 0;
  let hasMatch = false;
  let matchCount = 0;
  const hasQuery = tokens.length > 0;

  for (const node of nodes) {
    if (node.type === "file") {
      allFiles.push(node);
      const isSelected = selectedPaths.has(node.path);
      if (isSelected) selectedCount++;

      const matches =
        !hasQuery ||
        parentMatched ||
        matchesTokens(tokens, node.name, node.path, categoryTitle);
      if (matches) {
        hasMatch = true;
        if (hasQuery) matchCount++;
        visible.push({
          type: "file",
          file: node,
          selected: isSelected,
        });
      }
    } else if (node.type === "dir") {
      const folderKey = node.path || node.name;
      const nameMatches =
        !hasQuery ||
        parentMatched ||
        matchesTokens(tokens, node.name, folderKey, categoryTitle);

      const childProj = projectNodes(
        node.children,
        tokens,
        categoryTitle,
        expandedPaths,
        selectedPaths,
        nameMatches && hasQuery
      );
      allFiles.push(...childProj.allFiles);
      selectedCount += childProj.selectedCount;
      matchCount += childProj.matchCount;

      const dirMatches = !hasQuery || nameMatches || childProj.hasMatch;

      if (dirMatches) {
        hasMatch = true;
        const open = hasQuery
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

  return { visible, allFiles, selectedCount, hasMatch, matchCount };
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
  matchCount: number;
} {
  if (!data) return { categories: [], allFiles: [], matchCount: 0 };

  const tokens = tokenizeSearchQuery(searchQuery);
  const hasQuery = tokens.length > 0;
  const categories: ProjectedCategory[] = [];
  const allFiles: ResourceFile[] = [];
  let matchCount = 0;

  for (const cat of CATEGORIES) {
    const rawItems = data[cat.id] || [];
    const proj = projectNodes(
      rawItems,
      tokens,
      cat.title,
      expandedPaths,
      selectedPaths
    );
    allFiles.push(...proj.allFiles);
    matchCount += proj.matchCount;

    if (hasQuery && proj.visible.length === 0) {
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

  return { categories, allFiles, matchCount };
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

  const selectedTotalSize = React.useMemo(() => {
    if (selectedPaths.size === 0) return 0;
    let total = 0;
    for (const f of projection.allFiles) {
      if (selectedPaths.has(f.path) && typeof f.size === "number") {
        total += f.size;
      }
    }
    return total;
  }, [projection.allFiles, selectedPaths]);

  return {
    data,
    loading,
    error,
    lastUpdated: data?.metadata?.lastUpdated,
    categories: projection.categories,
    allFiles: projection.allFiles,
    totalFiles: projection.allFiles.length,
    matchCount: projection.matchCount,
    allExpanded,
    selectedPaths,
    selectedTotalSize,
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

export interface GlobalSearchHit {
  semester: SemesterId;
  semesterLabel: string;
  categoryTitle: string;
  file: ResourceFile;
}

export function useGlobalSearch(
  program: ProgramId,
  searchQuery: string,
  enabled: boolean
) {
  const [cache, setCache] = React.useState<
    Partial<Record<ProgramId, Partial<Record<SemesterId, SemesterData>>>>
  >({});
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) return;
    const cachedProg = cache[program];
    if (cachedProg && Object.keys(cachedProg).length === SEMESTERS.length) {
      return;
    }

    let active = true;
    setLoading(true);
    Promise.all(
      SEMESTERS.map(async (sem) => {
        const data = await loadSemesterIndex(program, sem.id);
        return [sem.id, data] as const;
      })
    )
      .then((entries) => {
        if (!active) return;
        const nextProg: Partial<Record<SemesterId, SemesterData>> = {};
        for (const [semId, data] of entries) {
          nextProg[semId] = data;
        }
        setCache((prev) => ({ ...prev, [program]: nextProg }));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, program, cache]);

  const results = React.useMemo(() => {
    if (!enabled) return [];
    const tokens = tokenizeSearchQuery(searchQuery);
    if (tokens.length === 0) return [];
    const progData = cache[program];
    if (!progData) return [];

    const hits: GlobalSearchHit[] = [];
    for (const sem of SEMESTERS) {
      const semData = progData[sem.id];
      if (!semData) continue;
      for (const cat of CATEGORIES) {
        const files = flattenFiles(semData[cat.id] || []);
        for (const file of files) {
          if (matchesTokens(tokens, file.name, file.path, cat.title, sem.label)) {
            hits.push({
              semester: sem.id,
              semesterLabel: sem.label,
              categoryTitle: cat.title,
              file,
            });
          }
        }
      }
    }
    return hits;
  }, [enabled, searchQuery, cache, program]);

  return { loading, results };
}
