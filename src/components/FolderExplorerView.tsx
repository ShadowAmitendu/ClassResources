import * as React from "react";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Download,
  File,
  Folder,
  FolderOpen,
  Loader2,
  Search,
  SearchX,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  CATEGORIES,
  downloadCategoryZip,
  flattenFiles,
  getFileMeta,
  resolveAssetUrl,
} from "@/lib/resources";
import type {
  CategoryId,
  ResourceFile,
  ResourceNode,
  SemesterData,
  SemesterId,
} from "@/types/resources";
import { cn } from "@/lib/utils";

export interface ExplorerLevel {
  name: string;
  items: ExplorerItem[];
}

export type ExplorerItem =
  | (ResourceNode & { categoryIcon?: LucideIcon })
  | {
      type: "dir";
      name: string;
      path: string;
      categoryIcon?: LucideIcon;
      children: ResourceNode[];
    };

interface FolderExplorerViewProps {
  semester: SemesterId;
  currentLevel: ExplorerLevel;
  isRoot: boolean;
  data: SemesterData;
  searchQuery: string;
  selectedPaths: Set<string>;
  onToggleFiles: (paths: string[], select: boolean) => void;
  onOpenFolder: (folder: ExplorerItem) => void;
}

function getFolderCheckState(
  children: ResourceNode[],
  selectedPaths: Set<string>
): boolean | "indeterminate" {
  const files = flattenFiles(children);
  if (files.length === 0) return false;
  const selectedCount = files.filter((f) => selectedPaths.has(f.path)).length;
  if (selectedCount === 0) return false;
  if (selectedCount === files.length) return true;
  return "indeterminate";
}

export function FolderExplorerView({
  semester,
  currentLevel,
  isRoot,
  data,
  searchQuery,
  selectedPaths,
  onToggleFiles,
  onOpenFolder,
}: FolderExplorerViewProps) {
  const [zipping, setZipping] = React.useState(false);
  const query = searchQuery.trim().toLowerCase();

  if (query) {
    const matches: { file: ResourceFile; pathName: string }[] = [];
    const walk = (nodes: ResourceNode[], prefix: string) => {
      for (const node of nodes) {
        if (node.type === "file") {
          if (node.name.toLowerCase().includes(query)) {
            matches.push({ file: node, pathName: prefix });
          }
        } else if (node.type === "dir") {
          walk(node.children, `${prefix} / ${node.name}`);
        }
      }
    };
    for (const cat of CATEGORIES) {
      walk(data[cat.id] || [], cat.title);
    }

    return (
      <div className="rounded-lg border bg-card">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Search className="size-4 text-muted-foreground" />
            <span>Search results</span>
          </div>
          <Badge variant="secondary">{matches.length}</Badge>
        </div>

        {matches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground px-4">
            <SearchX className="size-10 mb-3 opacity-40" />
            <p className="text-sm font-medium text-foreground">No matches found</p>
            <p className="text-xs mt-1">
              No resources match &ldquo;{searchQuery.trim()}&rdquo;
            </p>
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {matches.map(({ file, pathName }) => {
              const meta = getFileMeta(file.name);
              const FileIcon = meta.Icon;
              const isSelected = selectedPaths.has(file.path);
              return (
                <div
                  key={file.path}
                  className={cn(
                    "group flex items-start gap-3 rounded-lg border bg-background p-3 transition-colors hover:bg-accent/50",
                    isSelected && "border-primary/60 bg-accent/40"
                  )}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={(checked) =>
                      onToggleFiles([file.path], Boolean(checked))
                    }
                    aria-label={`Select ${file.name}`}
                    className="mt-1.5"
                  />
                  <a
                    href={resolveAssetUrl(file.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={file.name}
                    className="flex items-start gap-3 min-w-0 flex-1"
                  >
                    <div className="mt-0.5 rounded-md border bg-muted/40 p-2 shrink-0">
                      <FileIcon className={`size-4 ${meta.colorClass}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug line-clamp-2 break-all">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {pathName}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {meta.ext}
                    </Badge>
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const folders = currentLevel.items.filter(
    (item): item is Extract<ExplorerItem, { type: "dir" }> => item.type === "dir"
  );
  const files = currentLevel.items.filter(
    (item): item is ResourceFile => item.type === "file"
  );
  const totalInCurrentFolder = flattenFiles(currentLevel.items as ResourceNode[]).length;

  const filesCheckState = getFolderCheckState(files, selectedPaths);

  const handleDownloadFolder = async () => {
    if (zipping || totalInCurrentFolder === 0) return;
    setZipping(true);
    try {
      const slug = currentLevel.name.toLowerCase().replace(/[^a-z0-9]+/g, "_") as CategoryId;
      const ok = await downloadCategoryZip(
        slug,
        semester,
        currentLevel.items as ResourceNode[]
      );
      if (ok) toast.success("Folder archive ready");
    } catch (err) {
      console.error(err);
      toast.error("Error zipping folder");
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="rounded-lg border bg-card">
      {!isRoot && totalInCurrentFolder > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b bg-muted/20">
          <div>
            <h2 className="text-sm font-semibold">{currentLevel.name}</h2>
            <p className="text-xs text-muted-foreground">
              {folders.length > 0 && `${folders.length} folder${folders.length === 1 ? "" : "s"} · `}
              {totalInCurrentFolder} file{totalInCurrentFolder === 1 ? "" : "s"}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={zipping}
            onClick={handleDownloadFolder}
          >
            {zipping ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Download className="size-3.5" />
            )}
            <span>{zipping ? "Zipping…" : "Download folder (.zip)"}</span>
          </Button>
        </div>
      )}

      {folders.length === 0 && files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground px-4">
          <FolderOpen className="size-10 mb-3 opacity-40" />
          <p className="text-sm font-medium text-foreground">Folder is empty</p>
          <p className="text-xs mt-1">
            No materials or documents found in this directory.
          </p>
        </div>
      ) : (
        <div className="p-4 space-y-6">
          {folders.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Folder className="size-3.5" />
                  <span>Folders ({folders.length})</span>
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {folders.map((folder, idx) => {
                  const nestedFiles = flattenFiles(folder.children || []);
                  const fileCount = nestedFiles.length;
                  const FolderGlyph = folder.categoryIcon || Folder;
                  const checkState = getFolderCheckState(
                    folder.children || [],
                    selectedPaths
                  );
                  return (
                    <motion.div
                      key={folder.path || folder.name}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, delay: Math.min(idx * 0.025, 0.2) }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg border bg-background p-3 transition-colors hover:bg-accent/50",
                        checkState === true && "border-primary/60 bg-accent/40"
                      )}
                    >
                      {fileCount > 0 && (
                        <Checkbox
                          checked={checkState}
                          onCheckedChange={(checked) =>
                            onToggleFiles(
                              nestedFiles.map((f) => f.path),
                              checked === true
                            )
                          }
                          aria-label={`Select all files in ${folder.name}`}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenFolder(folder)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="rounded-md border bg-muted/50 p-2 text-foreground shrink-0 transition-transform duration-200 group-hover:scale-105">
                          <FolderGlyph className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-snug line-clamp-2 break-words">
                            {folder.name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {fileCount} file{fileCount === 1 ? "" : "s"}
                          </p>
                        </div>
                        <ChevronRight className="size-4 text-muted-foreground/60 group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          )}

          {files.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <File className="size-3.5" />
                  <span>Files ({files.length})</span>
                </h3>
                <label className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer select-none">
                  <Checkbox
                    checked={filesCheckState}
                    onCheckedChange={(checked) =>
                      onToggleFiles(
                        files.map((f) => f.path),
                        checked === true
                      )
                    }
                    aria-label="Select all files in this folder"
                  />
                  <span>Select all</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {files.map((file, idx) => {
                  const meta = getFileMeta(file.name);
                  const FileIcon = meta.Icon;
                  const isSelected = selectedPaths.has(file.path);
                  return (
                    <motion.div
                      key={file.path}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, delay: Math.min(idx * 0.025, 0.2) }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg border bg-background p-3 transition-colors hover:bg-accent/50",
                        isSelected && "border-primary/60 bg-accent/40"
                      )}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) =>
                          onToggleFiles([file.path], Boolean(checked))
                        }
                        aria-label={`Select ${file.name}`}
                      />
                      <a
                        href={resolveAssetUrl(file.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={file.name}
                        className="flex items-center gap-3 min-w-0 flex-1"
                      >
                        <div className="rounded-md border bg-muted/40 p-2 shrink-0 transition-transform duration-200 group-hover:scale-105">
                          <FileIcon className={`size-4 ${meta.colorClass}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-snug line-clamp-2 break-all">
                            {file.name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {meta.ext} document
                          </p>
                        </div>
                        <Download className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-y-0.5 shrink-0 transition-all" />
                      </a>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
