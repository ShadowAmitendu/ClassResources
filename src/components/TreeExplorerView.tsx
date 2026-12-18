import * as React from "react";
import {
  CheckSquare,
  Copy,
  Download,
  ExternalLink,
  Folder,
  FolderOpen,
  Inbox,
  Loader2,
  Square,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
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
  semester: SemesterId;
  node: ProjectedNode;
  onToggleFolder: (path: string) => void;
  onToggleFiles: (paths: string[], select: boolean) => void;
}

function collectNodeFiles(node: ProjectedNode): ResourceFile[] {
  if (node.type === "file") return [node.file];
  return node.children.flatMap(collectNodeFiles);
}

function TreeNode({
  semester,
  node,
  onToggleFolder,
  onToggleFiles,
}: TreeNodeProps) {
  if (node.type === "file") {
    const meta = getFileMeta(node.file.name);
    const FileIcon = meta.Icon;
    const fileUrl = resolveAssetUrl(node.file.url);

    const handleCopyLink = async () => {
      try {
        const fullUrl = new URL(fileUrl, window.location.origin).toString();
        await navigator.clipboard.writeText(fullUrl);
        toast.success("Link copied to clipboard");
      } catch {
        toast.error("Could not copy link");
      }
    };

    const handleDownloadSingle = () => {
      const a = document.createElement("a");
      a.href = fileUrl;
      a.download = node.file.name;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.click();
    };

    return (
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div className="rounded-md border border-border/50 odd:bg-background even:bg-muted/35 transition-colors hover:border-border">
            <FileTreeFile
              name={node.file.name}
              href={fileUrl}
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
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem
            onSelect={() => window.open(fileUrl, "_blank", "noopener,noreferrer")}
          >
            <ExternalLink className="size-4 text-muted-foreground" />
            <span>Open file</span>
          </ContextMenuItem>
          <ContextMenuItem onSelect={handleDownloadSingle}>
            <Download className="size-4 text-muted-foreground" />
            <span>Download</span>
          </ContextMenuItem>
          <ContextMenuItem onSelect={handleCopyLink}>
            <Copy className="size-4 text-muted-foreground" />
            <span>Copy link</span>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            onSelect={() => onToggleFiles([node.file.path], !node.selected)}
          >
            {node.selected ? (
              <Square className="size-4 text-muted-foreground" />
            ) : (
              <CheckSquare className="size-4 text-muted-foreground" />
            )}
            <span>{node.selected ? "Deselect" : "Select"}</span>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    );
  }

  const handleDownloadFolder = async () => {
    const files = collectNodeFiles(node);
    if (!files.length) return toast.info("Folder is empty");
    const slug = node.name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    toast.promise(
      downloadResourcesZip(`${slug}_${semester}_sem.zip`, files),
      {
        loading: `Zipping ${node.name}…`,
        success: "Folder archive ready",
        error: "Error zipping folder",
      }
    );
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div className="rounded-md border border-border/50 odd:bg-background even:bg-muted/35 transition-colors hover:border-border">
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
                semester={semester}
                node={child}
                onToggleFolder={onToggleFolder}
                onToggleFiles={onToggleFiles}
              />
            ))}
          </FileTreeFolder>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onSelect={() => onToggleFolder(node.path)}>
          {node.open ? (
            <Folder className="size-4 text-muted-foreground" />
          ) : (
            <FolderOpen className="size-4 text-muted-foreground" />
          )}
          <span>{node.open ? "Collapse folder" : "Expand folder"}</span>
        </ContextMenuItem>
        {node.fileCount > 0 && (
          <>
            <ContextMenuItem onSelect={handleDownloadFolder}>
              <Download className="size-4 text-muted-foreground" />
              <span>Download folder (.zip)</span>
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem
              onSelect={() =>
                onToggleFiles(node.nestedFilePaths, node.checkState !== true)
              }
            >
              {node.checkState === true ? (
                <Square className="size-4 text-muted-foreground" />
              ) : (
                <CheckSquare className="size-4 text-muted-foreground" />
              )}
              <span>
                {node.checkState === true ? "Deselect all files" : "Select all files"}
              </span>
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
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
            <div
              className={cn(
                "flex items-center justify-between gap-3 px-4 py-2.5 bg-muted/20",
                cat.visibleNodes.length > 0 && "border-b"
              )}
            >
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
                      semester={semester}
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
