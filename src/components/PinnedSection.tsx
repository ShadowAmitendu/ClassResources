import { Clock, Pin, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { SavedFileEntry } from "@/hooks/useStudyBookmarks";
import { formatBytes, getFileMeta } from "@/lib/resources";
import type { ResourceFile } from "@/types/resources";

interface PinnedSectionProps {
  pins: SavedFileEntry[];
  recents: SavedFileEntry[];
  onPreviewFile: (entry: SavedFileEntry) => void;
  onUnpin: (file: ResourceFile) => void;
  onClearRecents: () => void;
}

export function PinnedSection({
  pins,
  recents,
  onPreviewFile,
  onUnpin,
  onClearRecents,
}: PinnedSectionProps) {
  if (pins.length === 0 && recents.length === 0) return null;

  return (
    <div className="space-y-3">
      {pins.length > 0 && (
        <div className="rounded-lg border bg-card p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Pin className="size-3.5 text-primary" />
              <span>Pinned</span>
              <Badge variant="secondary" className="text-[10px] font-normal">
                {pins.length}
              </Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pins.map((item) => {
              const meta = getFileMeta(item.name);
              const FileIcon = meta.Icon;
              const sizeStr = formatBytes(item.size);
              return (
                <div
                  key={item.path}
                  className="group inline-flex max-w-full items-center gap-1.5 rounded-md border bg-muted/30 px-2 py-1 text-xs transition-colors hover:bg-muted/60"
                >
                  <button
                    type="button"
                    onClick={() => onPreviewFile(item)}
                    className="inline-flex min-w-0 items-center gap-1.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                  >
                    <FileIcon className={`size-3.5 shrink-0 ${meta.colorClass}`} />
                    <span className="max-w-[180px] truncate font-medium">
                      {item.name}
                    </span>
                    <Badge variant="outline" className="text-[9px] px-1 py-0 font-normal">
                      {item.program.toUpperCase()} {item.semester}
                    </Badge>
                    {sizeStr && (
                      <span className="hidden sm:inline text-[10px] text-muted-foreground tabular-nums">
                        {sizeStr}
                      </span>
                    )}
                  </button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() =>
                          onUnpin({
                            type: "file",
                            name: item.name,
                            path: item.path,
                            url: item.url,
                            size: item.size,
                          })
                        }
                        aria-label={`Unpin ${item.name}`}
                        className="ml-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <X className="size-3" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Unpin</TooltipContent>
                  </Tooltip>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {recents.length > 0 && (
        <div className="rounded-lg border bg-card p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Clock className="size-3.5 text-primary" />
              <span>Recently Viewed</span>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onClearRecents}
                  className="h-6 px-2 text-[11px]"
                >
                  <Trash2 className="size-3" />
                  <span>Clear</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear recent history</TooltipContent>
            </Tooltip>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {recents.map((item) => {
              const meta = getFileMeta(item.name);
              const FileIcon = meta.Icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onPreviewFile(item)}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-md border bg-muted/25 px-2 py-1 text-xs transition-colors hover:bg-muted/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <FileIcon className={`size-3.5 shrink-0 ${meta.colorClass}`} />
                  <span className="max-w-[180px] truncate">{item.name}</span>
                  <Badge variant="outline" className="text-[9px] px-1 py-0 font-normal">
                    {item.program.toUpperCase()} {item.semester}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
