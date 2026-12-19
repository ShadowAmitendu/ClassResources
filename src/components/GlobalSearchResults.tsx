import { Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBytes, getFileMeta } from "@/lib/resources";
import type { GlobalSearchHit } from "@/lib/tree-explorer";
import type { ProgramId, ResourceFile, SemesterId } from "@/types/resources";

interface GlobalSearchResultsProps {
  program: ProgramId;
  loading: boolean;
  results: GlobalSearchHit[];
  onCloseGlobal: () => void;
  onPreviewFile: (file: ResourceFile, program: ProgramId, semester: SemesterId) => void;
  onJumpToSemester: (semester: SemesterId) => void;
}

export function GlobalSearchResults({
  program,
  loading,
  results,
  onCloseGlobal,
  onPreviewFile,
  onJumpToSemester,
}: GlobalSearchResultsProps) {
  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b bg-muted/20 px-4 py-2.5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Globe className="size-4 text-primary" />
          <span>All {program.toUpperCase()} semesters</span>
          <Badge variant="secondary" className="text-[11px] font-normal">
            {results.length}
          </Badge>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={onCloseGlobal}
          className="h-7 px-2.5 text-xs"
        >
          Current sem only
        </Button>
      </div>
      {loading ? (
        <div className="p-4 space-y-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : results.length === 0 ? (
        <div className="p-6 text-center text-sm text-muted-foreground">
          No matching files found across {program.toUpperCase()} semesters.
        </div>
      ) : (
        <div className="divide-y">
          {results.slice(0, 50).map((hit) => {
            const meta = getFileMeta(hit.file.name);
            const FileIcon = meta.Icon;
            const sizeStr = formatBytes(hit.file.size);
            return (
              <div
                key={`${hit.semester}:${hit.file.path}`}
                className="flex items-center justify-between gap-3 px-4 py-2 text-sm hover:bg-muted/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onPreviewFile(hit.file, program, hit.semester)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                >
                  <FileIcon className={`size-4 shrink-0 ${meta.colorClass}`} />
                  <span className="truncate font-medium">{hit.file.name}</span>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  {sizeStr && (
                    <span className="hidden sm:inline text-[11px] text-muted-foreground tabular-nums">
                      {sizeStr}
                    </span>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onJumpToSemester(hit.semester)}
                    className="h-6 px-2 text-[11px]"
                  >
                    {hit.semester.toUpperCase()} · {hit.categoryTitle}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
