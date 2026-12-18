import * as React from "react";
import {
  ChevronDown,
  Download,
  Folder,
  FolderOpen,
  Inbox,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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

interface TreeNodeProps {
  node: ResourceNode;
  query: string;
  expandAllSignal: { open: boolean; version: number };
}

function TreeNode({ node, query, expandAllSignal }: TreeNodeProps) {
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
    return (
      <li>
        <a
          href={resolveAssetUrl(node.url)}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-accent/50 transition-colors"
        >
          <FileIcon className={cn("size-4 shrink-0", meta.colorClass)} />
          <span className="flex-1 min-w-0 truncate text-foreground">
            {node.name}
          </span>
          <Badge variant="outline" className="text-[10px] hidden sm:inline-flex">
            {meta.ext}
          </Badge>
          <Download className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
        </a>
      </li>
    );
  }

  const fileCount = flattenFiles(node.children).length;

  return (
    <li>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium bg-muted/30 hover:bg-muted/60 transition-colors text-left cursor-pointer"
          >
            {open ? (
              <FolderOpen className="size-4 shrink-0 text-foreground" />
            ) : (
              <Folder className="size-4 shrink-0 text-muted-foreground" />
            )}
            <span className="flex-1 min-w-0 truncate">{node.name}</span>
            <Badge variant="secondary" className="text-[11px] font-normal">
              {fileCount}
            </Badge>
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                open && "rotate-180"
              )}
            />
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <ul className="tree-branch pl-7 border-t divide-y divide-border/60">
            {node.children.map((child) => (
              <TreeNode
                key={child.path || child.name}
                node={child}
                query={query}
                expandAllSignal={expandAllSignal}
              />
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

export function TreeExplorerView({
  semester,
  data,
  searchQuery,
  expandAllSignal,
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
        const totalCount = flattenFiles(items).length;
        const visibleItems = query
          ? items.filter((item) => nodeMatches(item, query))
          : items;

        if (query && visibleItems.length === 0) return null;

        const CatIcon = cat.icon;
        const isZipping = downloadingId === cat.id;

        return (
          <div key={cat.id} className="rounded-lg border bg-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b bg-muted/20">
              <div className="flex items-center gap-2.5 min-w-0">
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
                  className="h-8 shrink-0"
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
              <ul className="divide-y divide-border/60">
                {visibleItems.map((node) => (
                  <TreeNode
                    key={node.path || node.name}
                    node={node}
                    query={query}
                    expandAllSignal={expandAllSignal}
                  />
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
