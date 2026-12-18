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
  downloadResourcesZip,
  getFileMeta,
  resolveAssetUrl,
} from "@/lib/resources";
import type { ProjectedCategory, ProjectedNode } from "@/lib/tree-explorer";
import type { CategoryId, ResourceFile, SemesterId } from "@/types/resources";
import { cn } from "@/lib/utils";

interface TreeExplorerViewProps {
  semester: SemesterId;
  categories: ProjectedCategory[];
  onToggleFolder: (path: string) => void;
  onToggleFiles: (paths: string[], select: boolean) => void;
}

interface TreeNodeProps {
  node: ProjectedNode;
  onToggleFolder: (path: string) => void;
  onToggleFiles: (paths: string[], select: boolean) => void;
}

function TreeNode({ node, onToggleFolder, onToggleFiles }: TreeNodeProps) {
  if (node.type === "file") {
    const meta = getFileMeta(node.file.name);
    const FileIcon = meta.Icon;
    return (
      <FileTreeFile
        name={node.file.name}
        href={resolveAssetUrl(node.file.url)}
        target="_blank"
        rel="noopener noreferrer"
        title={node.file.name}
        checkbox={
          <Checkbox
            checked={node.selected}
            onCheckedChange={(checked) =>
              onToggleFiles([node.file.path], Boolean(checked))
            }
            aria-label={`Select ${node.file.name}`}
          />
        }
        icon={
          <FileIcon
            className={cn("size-4 shrink-0", meta.colorClass)}
            fill="currentColor"
            fillOpacity={0.22}
          />
        }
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

  return (
    <FileTreeFolder
      name={node.name}
      open={node.open}
      onToggle={() => onToggleFolder(node.path)}
      checkbox={
        node.fileCount > 0 ? (
          <Checkbox
            checked={node.checkState}
            onCheckedChange={(checked) =>
              onToggleFiles(node.nestedFilePaths, checked === true)
            }
            aria-label={`Select all files in ${node.name}`}
          />
        ) : (
          <span className="size-4 shrink-0" aria-hidden="true" />
        )
      }
      badge={
        <span className="text-xs text-muted-foreground font-normal tabular-nums">
          {node.fileCount}
        </span>
      }
    >
      {node.children.map((child) => (
        <TreeNode
          key={child.type === "file" ? child.file.path : child.path}
          node={child}
          onToggleFolder={onToggleFolder}
          onToggleFiles={onToggleFiles}
        />
      ))}
    </FileTreeFolder>
  );
}

export function TreeExplorerView({
  semester,
  categories,
  onToggleFolder,
  onToggleFiles,
}: TreeExplorerViewProps) {
  const [downloadingId, setDownloadingId] = React.useState<CategoryId | null>(
    null
  );

  const handleDownloadAll = async (
    categoryId: CategoryId,
    files: ResourceFile[]
  ) => {
    if (downloadingId) return;
    setDownloadingId(categoryId);
    try {
      const ok = await downloadResourcesZip(
        `${categoryId}_${semester}_sem.zip`,
        files
      );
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
      {categories.map((cat) => {
        const totalCount = cat.allFiles.length;
        const CatIcon = cat.icon;
        const isZipping = downloadingId === cat.id;

        return (
          <div key={cat.id} className="rounded-lg border bg-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b bg-muted/20">
              <div className="flex items-center gap-2.5 min-w-0">
                {totalCount > 0 && (
                  <Checkbox
                    checked={cat.checkState}
                    onCheckedChange={(checked) =>
                      onToggleFiles(cat.allFilePaths, checked === true)
                    }
                    aria-label={`Select all files in ${cat.title}`}
                  />
                )}
                <CatIcon
                  className="size-4 text-muted-foreground shrink-0"
                  fill="currentColor"
                  fillOpacity={0.2}
                />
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
                  onClick={() => handleDownloadAll(cat.id, cat.allFiles)}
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

            {cat.visibleNodes.length > 0 && (
              <div className="p-2">
                <FileTree>
                  {cat.visibleNodes.map((node) => (
                    <TreeNode
                      key={node.type === "file" ? node.file.path : node.path}
                      node={node}
                      onToggleFolder={onToggleFolder}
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
