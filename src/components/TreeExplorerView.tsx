import * as React from "react";
import { Download, Inbox, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FileTree,
  FileTreeFile,
  FileTreeFolder,
} from "@/components/ui/file-tree";
import {
  CATEGORIES,
  downloadCategoryZip,
  flattenFiles,
  getFileMeta,
  resolveAssetUrl,
} from "@/lib/resources";
import type {
  CategoryId,
  ResourceNode,
  SemesterData,
  SemesterId,
} from "@/types/resources";
import { cn } from "@/lib/utils";

interface TreeExplorerViewProps {
  semester: SemesterId;
  data: SemesterData;
  searchQuery: string;
  expandAllSignal: { open: boolean; version: number };
  selectedPaths: Set<string>;
  onToggleFiles: (paths: string[], select: boolean) => void;
}

function nodeMatches(node: ResourceNode, query: string): boolean {
  if (!query) return true;
  if (node.type === "file") {
    return node.name.toLowerCase().includes(query);
  }
  return (
    node.name.toLowerCase().includes(query) ||
    node.children.some((child) => nodeMatches(child, query))
  );
}

function getCheckState(
  nodes: ResourceNode[],
  selectedPaths: Set<string>
): boolean | "indeterminate" {
  const files = flattenFiles(nodes);
  if (files.length === 0) return false;
  const count = files.filter((f) => selectedPaths.has(f.path)).length;
  if (count === 0) return false;
  if (count === files.length) return true;
  return "indeterminate";
}

interface TreeNodeProps {
  node: ResourceNode;
  query: string;
  expandAllSignal: { open: boolean; version: number };
  selectedPaths: Set<string>;
  onToggleFiles: (paths: string[], select: boolean) => void;
}

function TreeNode({
  node,
  query,
  expandAllSignal,
  selectedPaths,
  onToggleFiles,
}: TreeNodeProps) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (expandAllSignal.version > 0) {
      setOpen(expandAllSignal.open);
    }
  }, [expandAllSignal]);

  React.useEffect(() => {
    if (query && node.type === "dir") {
      const hasMatch = node.children.some((c) => nodeMatches(c, query));
      if (hasMatch) setOpen(true);
    }
  }, [query, node]);

  if (!nodeMatches(node, query)) return null;

  if (node.type === "file") {
    const meta = getFileMeta(node.name);
    const FileIcon = meta.Icon;
    const isSelected = selectedPaths.has(node.path);
    return (
      <FileTreeFile
        name={node.name}
        href={resolveAssetUrl(node.url)}
        target="_blank"
        rel="noopener noreferrer"
        title={node.name}
        checkbox={
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) =>
              onToggleFiles([node.path], Boolean(checked))
            }
            aria-label={`Select ${node.name}`}
          />
        }
        icon={<FileIcon className={cn("size-4 shrink-0", meta.colorClass)} />}
        rightSlot={
          <span className="flex items-center gap-2 shrink-0">
            <Badge
              variant="outline"
              className="text-[10px] px-1.5 py-0 hidden sm:inline-flex font-normal"
            >
              {meta.ext}
            </Badge>
            <Download className="size-3.5 text-muted-foreground opacity-75 group-hover:opacity-100 group-hover:text-foreground transition-all" />
          </span>
        }
      />
    );
  }

  const nestedFiles = flattenFiles(node.children);
  const fileCount = nestedFiles.length;
  const checkState = getCheckState(node.children, selectedPaths);

  return (
    <FileTreeFolder
      name={node.name}
      open={open}
      onOpenChange={setOpen}
      checkbox={
        fileCount > 0 ? (
          <Checkbox
            checked={checkState}
            onCheckedChange={(checked) =>
              onToggleFiles(
                nestedFiles.map((f) => f.path),
                checked === true
              )
            }
            aria-label={`Select all files in ${node.name}`}
          />
        ) : undefined
      }
      badge={
        <span className="text-xs text-muted-foreground font-normal tabular-nums">
          {fileCount}
        </span>
      }
    >
      {node.children.map((child) => (
        <TreeNode
          key={child.path || child.name}
          node={child}
          query={query}
          expandAllSignal={expandAllSignal}
          selectedPaths={selectedPaths}
          onToggleFiles={onToggleFiles}
        />
      ))}
    </FileTreeFolder>
  );
}

export function TreeExplorerView({
  semester,
  data,
  searchQuery,
  expandAllSignal,
  selectedPaths,
  onToggleFiles,
}: TreeExplorerViewProps) {
  const [downloadingId, setDownloadingId] = React.useState<CategoryId | null>(
    null
  );
  const query = searchQuery.trim().toLowerCase();

  const handleDownloadAll = async (
    categoryId: CategoryId,
    items: ResourceNode[]
  ) => {
    if (downloadingId) return;
    setDownloadingId(categoryId);
    try {
      const ok = await downloadCategoryZip(categoryId, semester, items);
      if (ok) {
        toast.success("Download ready");
      } else {
        toast.info("Nothing to download");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error zipping files");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {CATEGORIES.map((cat) => {
        const items = data[cat.id] || [];
        const allFiles = flattenFiles(items);
        const totalCount = allFiles.length;
        const visibleItems = query
          ? items.filter((item) => nodeMatches(item, query))
          : items;

        if (query && visibleItems.length === 0) return null;

        const CatIcon = cat.icon;
        const isZipping = downloadingId === cat.id;
        const catCheckState = getCheckState(items, selectedPaths);

        return (
          <div key={cat.id} className="rounded-lg border bg-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b bg-muted/20">
              <div className="flex items-center gap-2.5 min-w-0">
                {totalCount > 0 && (
                  <Checkbox
                    checked={catCheckState}
                    onCheckedChange={(checked) =>
                      onToggleFiles(
                        allFiles.map((f) => f.path),
                        checked === true
                      )
                    }
                    aria-label={`Select all files in ${cat.title}`}
                  />
                )}
                <CatIcon className="size-4 text-muted-foreground shrink-0" />
                <h2 className="text-sm font-semibold truncate">{cat.title}</h2>
                <Badge variant="secondary" className="text-[11px] font-normal">
                  {totalCount}
                </Badge>
              </div>

              {totalCount > 0 ? (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isZipping}
                  onClick={() => handleDownloadAll(cat.id, items)}
                  className="h-7 px-2.5 text-xs shrink-0"
                >
                  {isZipping ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Download className="size-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {isZipping ? "Zipping…" : "Download all"}
                  </span>
                </Button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                  <Inbox className="size-3.5" />
                  <span>Empty</span>
                </span>
              )}
            </div>

            {visibleItems.length > 0 && (
              <div className="p-2 sm:p-3">
                <FileTree>
                  {visibleItems.map((node) => (
                    <TreeNode
                      key={node.path || node.name}
                      node={node}
                      query={query}
                      expandAllSignal={expandAllSignal}
                      selectedPaths={selectedPaths}
                      onToggleFiles={onToggleFiles}
                    />
                  ))}
                </FileTree>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
