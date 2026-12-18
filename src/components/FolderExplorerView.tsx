import * as React from "react";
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
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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
  onOpenFolder: (folder: ExplorerItem) => void;
}

export function FolderExplorerView({
  semester,
  currentLevel,
  isRoot,
  data,
  searchQuery,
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
      <Card className="p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2 pb-3 text-sm font-semibold">
          <div className="flex items-center gap-2">
            <Search className="size-4 text-primary" />
            <span>Search Results</span>
          </div>
          <Badge variant="secondary">{matches.length} found</Badge>
        </div>
        <Separator className="mb-4" />

        {matches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <SearchX className="size-12 mb-3 opacity-40" />
            <h3 className="text-base font-semibold text-foreground">No matches found</h3>
            <p className="text-sm mt-1">
              No resources found matching &ldquo;{searchQuery.trim()}&rdquo;
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {matches.map(({ file, pathName }) => {
              const meta = getFileMeta(file.name);
              const FileIcon = meta.Icon;
              return (
                <a
                  key={file.path}
                  href={resolveAssetUrl(file.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={file.name}
                  className="group flex flex-col justify-between rounded-xl border bg-card p-3.5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <FileIcon className={`size-8 ${meta.colorClass}`} />
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 ${meta.badgeClass}`}
                      >
                        {meta.ext}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium leading-snug line-clamp-2 break-words text-foreground">
                      {file.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1 truncate">
                      {pathName}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Open file</span>
                    <Download className="size-3.5 group-hover:text-primary transition-colors" />
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </Card>
    );
  }

  const folders = currentLevel.items.filter(
    (item): item is Extract<ExplorerItem, { type: "dir" }> => item.type === "dir"
  );
  const files = currentLevel.items.filter(
    (item): item is ResourceFile => item.type === "file"
  );
  const totalInCurrentFolder = flattenFiles(currentLevel.items as ResourceNode[]).length;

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
    <Card className="p-4 sm:p-6 space-y-6">
      {!isRoot && totalInCurrentFolder > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b">
          <div>
            <h2 className="text-base font-semibold">{currentLevel.name}</h2>
            <p className="text-xs text-muted-foreground">
              {folders.length > 0 && `${folders.length} folder${folders.length === 1 ? "" : "s"} • `}
              {totalInCurrentFolder} file{totalInCurrentFolder === 1 ? "" : "s"} total
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            disabled={zipping}
            onClick={handleDownloadFolder}
            className="rounded-full"
          >
            {zipping ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            <span>{zipping ? "Zipping…" : "Download folder"}</span>
          </Button>
        </div>
      )}

      {folders.length === 0 && files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
          <FolderOpen className="size-12 mb-3 opacity-40" />
          <h3 className="text-base font-semibold text-foreground">Folder is empty</h3>
          <p className="text-sm mt-1">
            No materials or documents found in this directory.
          </p>
        </div>
      ) : (
        <>
          {folders.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Folder className="size-4" />
                  <span className="text-foreground">Folders</span>
                </div>
                <Badge variant="secondary" className="rounded-full">
                  {folders.length}
                </Badge>
              </div>
              <Separator />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                {folders.map((folder) => {
                  const fileCount = flattenFiles(folder.children || []).length;
                  const FolderGlyph = folder.categoryIcon || Folder;
                  return (
                    <button
                      key={folder.path || folder.name}
                      type="button"
                      onClick={() => onOpenFolder(folder)}
                      className="group flex items-center gap-3.5 rounded-xl border bg-card p-3.5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:bg-accent/40 hover:shadow-md cursor-pointer"
                    >
                      <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                        <FolderGlyph className="size-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate text-foreground">
                          {folder.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {fileCount} file{fileCount === 1 ? "" : "s"}
                        </p>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {files.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <div className="flex items-center gap-2">
                  <File className="size-4" />
                  <span className="text-foreground">Files</span>
                </div>
                <Badge variant="secondary" className="rounded-full">
                  {files.length}
                </Badge>
              </div>
              <Separator />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                {files.map((file) => {
                  const meta = getFileMeta(file.name);
                  const FileIcon = meta.Icon;
                  return (
                    <a
                      key={file.path}
                      href={resolveAssetUrl(file.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={file.name}
                      className="group flex flex-col justify-between rounded-xl border bg-card p-3.5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <FileIcon className={`size-8 ${meta.colorClass}`} />
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 ${meta.badgeClass}`}
                          >
                            {meta.ext}
                          </Badge>
                        </div>
                        <p className="text-xs font-medium leading-snug line-clamp-2 break-words text-foreground">
                          {file.name}
                        </p>
                      </div>
                      <div className="mt-3 pt-2 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>Open file</span>
                        <Download className="size-3.5 group-hover:text-primary transition-colors" />
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </Card>
  );
}
