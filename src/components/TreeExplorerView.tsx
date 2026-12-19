import { AnimatePresence, motion } from "framer-motion";
import { DURATION_UI, EASE_OUT, SPRING_CRISP } from "@/lib/motion";
import {
  CheckSquare,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Folder,
  FolderOpen,
  Inbox,
  Loader2,
  Pin,
  PinOff,
  Square,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatBytes, getFileMeta, resolveAssetUrl } from "@/lib/resources";
import {
  tokenizeSearchQuery,
  type ProjectedCategory,
  type ProjectedNode,
} from "@/lib/tree-explorer";
import type { CategoryId, ResourceFile } from "@/types/resources";
import { cn } from "@/lib/utils";

interface TreeExplorerViewProps {
  categories: ProjectedCategory[];
  searchQuery?: string;
  downloadingKey: string | null;
  pinnedPaths?: Set<string>;
  onToggleFolder: (path: string) => void;
  onToggleFiles: (paths: string[], select: boolean) => void;
  onDownloadCategory: (categoryId: CategoryId, files: ResourceFile[]) => void;
  onDownloadFolder: (folderName: string, filePaths: string[]) => void;
  onPreviewFile?: (file: ResourceFile) => void;
  onTogglePin?: (file: ResourceFile) => void;
}

interface TreeNodeProps {
  node: ProjectedNode;
  searchTokens: string[];
  pinnedPaths?: Set<string>;
  onToggleFolder: (path: string) => void;
  onToggleFiles: (paths: string[], select: boolean) => void;
  onDownloadFolder: (folderName: string, filePaths: string[]) => void;
  onPreviewFile?: (file: ResourceFile) => void;
  onTogglePin?: (file: ResourceFile) => void;
}

function HighlightText({ text, tokens }: { text: string; tokens: string[] }) {
  if (tokens.length === 0) return <>{text}</>;
  const escaped = tokens
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .filter(Boolean);
  if (escaped.length === 0) return <>{text}</>;

  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="rounded-xs bg-primary/25 px-0.5 text-foreground"
          >
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}

function TreeNode({
  node,
  searchTokens,
  pinnedPaths,
  onToggleFolder,
  onToggleFiles,
  onDownloadFolder,
  onPreviewFile,
  onTogglePin,
}: TreeNodeProps) {
  if (node.type === "file") {
    const meta = getFileMeta(node.file.name);
    const FileIcon = meta.Icon;
    const fileUrl = resolveAssetUrl(node.file.url);
    const sizeLabel = formatBytes(node.file.size);
    const isPinned = pinnedPaths?.has(node.file.path) ?? false;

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
            <div className="group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex size-4 shrink-0 items-center justify-center">
                    <Checkbox
                      checked={node.selected}
                      onCheckedChange={(checked) =>
                        onToggleFiles([node.file.path], Boolean(checked))
                      }
                      aria-label={`Select ${node.file.name}`}
                    />
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {node.selected ? "Deselect file" : "Select file"}
                </TooltipContent>
              </Tooltip>
              <button
                type="button"
                role="treeitem"
                onClick={() =>
                  onPreviewFile
                    ? onPreviewFile(node.file)
                    : window.open(fileUrl, "_blank", "noopener,noreferrer")
                }
                title={node.file.name}
                className="flex flex-1 min-w-0 items-center gap-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              >
                <FileIcon
                  className={cn("size-4 shrink-0", meta.colorClass)}
                  fill="currentColor"
                  fillOpacity={0.22}
                />
                <span className="truncate flex-1">
                  <HighlightText text={node.file.name} tokens={searchTokens} />
                </span>
              </button>
              <span className="flex items-center gap-2 shrink-0">
                {sizeLabel && (
                  <span className="hidden md:inline text-[11px] text-muted-foreground tabular-nums">
                    {sizeLabel}
                  </span>
                )}
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 hidden sm:inline-flex font-normal"
                >
                  {meta.ext}
                </Badge>
                {onTogglePin && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => onTogglePin(node.file)}
                        aria-label={isPinned ? `Unpin ${node.file.name}` : `Pin ${node.file.name}`}
                        className={cn(
                          "inline-flex items-center justify-center rounded-xs p-0.5 transition-colors cursor-pointer",
                          isPinned
                            ? "text-primary"
                            : "text-muted-foreground opacity-70 hover:opacity-100 hover:text-foreground"
                        )}
                      >
                        <Pin className="size-3.5" fill={isPinned ? "currentColor" : "none"} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>{isPinned ? "Unpin file" : "Pin file"}</TooltipContent>
                  </Tooltip>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={fileUrl}
                      download={node.file.name}
                      aria-label={`Download ${node.file.name}`}
                      className="inline-flex items-center justify-center rounded-xs p-0.5 text-muted-foreground opacity-75 hover:opacity-100 hover:text-foreground transition-all"
                    >
                      <Download className="size-3.5" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>Download {node.file.name}</TooltipContent>
                </Tooltip>
              </span>
            </div>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          {onPreviewFile && (
            <ContextMenuItem
              onSelect={() => onPreviewFile(node.file)}
              className="hidden sm:flex"
            >
              <Eye className="size-4 text-muted-foreground" />
              <span>Quick preview</span>
            </ContextMenuItem>
          )}
          <ContextMenuItem
            onSelect={() => window.open(fileUrl, "_blank", "noopener,noreferrer")}
          >
            <ExternalLink className="size-4 text-muted-foreground" />
            <span>Open in new tab</span>
          </ContextMenuItem>
          <ContextMenuItem onSelect={handleDownloadSingle}>
            <Download className="size-4 text-muted-foreground" />
            <span>Download</span>
          </ContextMenuItem>
          <ContextMenuItem onSelect={handleCopyLink}>
            <Copy className="size-4 text-muted-foreground" />
            <span>Copy link</span>
          </ContextMenuItem>
          {onTogglePin && (
            <ContextMenuItem onSelect={() => onTogglePin(node.file)}>
              {isPinned ? (
                <PinOff className="size-4 text-muted-foreground" />
              ) : (
                <Pin className="size-4 text-muted-foreground" />
              )}
              <span>{isPinned ? "Unpin" : "Pin"}</span>
            </ContextMenuItem>
          )}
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

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div className="rounded-md border border-border/50 odd:bg-background even:bg-muted/35 transition-colors hover:border-border">
          <Collapsible
            open={node.open}
            onOpenChange={() => onToggleFolder(node.path)}
            className="flex flex-col"
          >
            <div className="group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/60">
              <span className="inline-flex size-4 shrink-0 items-center justify-center">
                {node.fileCount > 0 ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="inline-flex">
                        <Checkbox
                          checked={node.checkState}
                          onCheckedChange={(checked) =>
                            onToggleFiles(node.nestedFilePaths, checked === true)
                          }
                          aria-label={`Select all files in ${node.name}`}
                        />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {node.checkState === true
                        ? `Deselect all in ${node.name}`
                        : `Select all in ${node.name}`}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <span className="size-4 shrink-0" aria-hidden="true" />
                )}
              </span>
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  role="treeitem"
                  aria-expanded={node.open}
                  className="flex flex-1 min-w-0 items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm cursor-pointer"
                >
                  <motion.span
                    key={node.open ? "open" : "closed"}
                    initial={{ scale: 0.85, rotate: node.open ? -6 : 6 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={SPRING_CRISP}
                    className="inline-flex shrink-0"
                  >
                    {node.open ? (
                      <FolderOpen
                        className="size-4 text-foreground"
                        fill="currentColor"
                        fillOpacity={0.22}
                      />
                    ) : (
                      <Folder
                        className="size-4 text-muted-foreground group-hover:text-foreground transition-colors"
                        fill="currentColor"
                        fillOpacity={0.22}
                      />
                    )}
                  </motion.span>
                  <span className="truncate flex-1">
                    <HighlightText text={node.name} tokens={searchTokens} />
                  </span>
                  <span className="text-xs text-muted-foreground font-normal tabular-nums">
                    {node.fileCount}
                  </span>
                </button>
              </CollapsibleTrigger>
            </div>
            <AnimatePresence initial={false}>
              {node.open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: DURATION_UI, ease: EASE_OUT }}
                  className="overflow-hidden"
                >
                  <div className="ml-4 mt-0.5 mb-1.5 mr-1.5 flex flex-col gap-1 border-l border-border/80 pl-3">
                    {node.children.map((child) => (
                      <TreeNode
                        key={child.type === "file" ? child.file.path : child.path}
                        node={child}
                        searchTokens={searchTokens}
                        pinnedPaths={pinnedPaths}
                        onToggleFolder={onToggleFolder}
                        onToggleFiles={onToggleFiles}
                        onDownloadFolder={onDownloadFolder}
                        onPreviewFile={onPreviewFile}
                        onTogglePin={onTogglePin}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Collapsible>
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
            <ContextMenuItem
              onSelect={() =>
                onDownloadFolder(node.name, node.nestedFilePaths)
              }
            >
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
                {node.checkState === true
                  ? "Deselect all files"
                  : "Select all files"}
              </span>
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function TreeExplorerView({
  categories,
  searchQuery = "",
  downloadingKey,
  pinnedPaths,
  onToggleFolder,
  onToggleFiles,
  onDownloadCategory,
  onDownloadFolder,
  onPreviewFile,
  onTogglePin,
}: TreeExplorerViewProps) {
  const searchTokens = tokenizeSearchQuery(searchQuery);
  return (
    <div className="space-y-4">
      {categories.map((cat) => {
        const totalCount = cat.allFiles.length;
        const CatIcon = cat.icon;
        const isZipping = downloadingKey === `cat:${cat.id}`;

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
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="inline-flex">
                        <Checkbox
                          checked={cat.checkState}
                          onCheckedChange={(checked) =>
                            onToggleFiles(cat.allFilePaths, checked === true)
                          }
                          aria-label={`Select all files in ${cat.title}`}
                        />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {cat.checkState === true
                        ? `Deselect all in ${cat.title}`
                        : `Select all in ${cat.title}`}
                    </TooltipContent>
                  </Tooltip>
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
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      disabled={Boolean(downloadingKey)}
                      onClick={() => onDownloadCategory(cat.id, cat.allFiles)}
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
                  </TooltipTrigger>
                  <TooltipContent>
                    Download all {cat.title} files (.zip)
                  </TooltipContent>
                </Tooltip>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                  <Inbox className="size-3.5" />
                  <span>Empty</span>
                </span>
              )}
            </div>

            {cat.visibleNodes.length > 0 && (
              <div className="p-2">
                <div
                  role="tree"
                  className="flex flex-col gap-0.5 text-sm select-none"
                >
                  {cat.visibleNodes.map((node) => (
                    <TreeNode
                      key={node.type === "file" ? node.file.path : node.path}
                      node={node}
                      searchTokens={searchTokens}
                      pinnedPaths={pinnedPaths}
                      onToggleFolder={onToggleFolder}
                      onToggleFiles={onToggleFiles}
                      onDownloadFolder={onDownloadFolder}
                      onPreviewFile={onPreviewFile}
                      onTogglePin={onTogglePin}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
