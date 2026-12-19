import * as React from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ChevronsDownUp,
  ChevronsUpDown,
  Download,
  Globe,
  Loader2,
  Search,
  Share2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FilePreviewModal } from "@/components/FilePreviewModal";
import { NoticeBanner } from "@/components/NoticeBanner";
import { PinnedSection } from "@/components/PinnedSection";
import { TreeExplorerView } from "@/components/TreeExplorerView";
import { useStudyBookmarks, type SavedFileEntry } from "@/hooks/useStudyBookmarks";
import {
  PROGRAMS,
  SEMESTERS,
  formatBytes,
  getFileMeta,
} from "@/lib/resources";
import {
  useGlobalSearch,
  useResourceExplorer,
} from "@/lib/tree-explorer";
import type { ProgramId, ResourceFile, SemesterId } from "@/types/resources";

const LAST_STATE_KEY = "class-resources-last-view";

function isValidProgram(val: string | null): val is ProgramId {
  return PROGRAMS.some((p) => p.id === val);
}

function isValidSemester(val: string | null): val is SemesterId {
  return SEMESTERS.some((s) => s.id === val);
}

function readLastView(): { program: ProgramId; semester: SemesterId } {
  try {
    const raw = localStorage.getItem(LAST_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { program?: string; semester?: string };
      const p = parsed.program ?? null;
      const s = parsed.semester ?? null;
      return {
        program: isValidProgram(p) ? p : "bca",
        semester: isValidSemester(s) ? s : "7th",
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { program: "bca", semester: "7th" };
}

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLast = React.useMemo(() => readLastView(), []);

  const urlProgram = searchParams.get("program");
  const urlSemester = searchParams.get("sem");
  const urlQuery = searchParams.get("q") ?? "";

  const program: ProgramId = isValidProgram(urlProgram)
    ? urlProgram
    : initialLast.program;
  const semester: SemesterId = isValidSemester(urlSemester)
    ? urlSemester
    : initialLast.semester;
  const searchQuery = urlQuery;

  const [globalSearch, setGlobalSearch] = React.useState(false);
  const [previewFile, setPreviewFile] = React.useState<ResourceFile | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const explorer = useResourceExplorer(program, semester, searchQuery);
  const global = useGlobalSearch(program, searchQuery, globalSearch);
  const bookmarks = useStudyBookmarks();

  const updateParams = React.useCallback(
    (next: { program?: ProgramId; sem?: SemesterId; q?: string }) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          const nextProg = next.program ?? program;
          const nextSem = next.sem ?? semester;
          const nextQ = next.q !== undefined ? next.q : searchQuery;

          params.set("program", nextProg);
          params.set("sem", nextSem);
          if (nextQ.trim()) {
            params.set("q", nextQ);
          } else {
            params.delete("q");
          }
          return params;
        },
        { replace: true }
      );
    },
    [program, semester, searchQuery, setSearchParams]
  );

  React.useEffect(() => {
    try {
      localStorage.setItem(
        LAST_STATE_KEY,
        JSON.stringify({ program, semester })
      );
    } catch {
      // Ignore storage errors
    }
  }, [program, semester]);

  const setSearchQuery = React.useCallback(
    (q: string) => {
      updateParams({ q });
    },
    [updateParams]
  );

  const handlePreviewFile = React.useCallback(
    (file: ResourceFile, overrideProgram?: ProgramId, overrideSemester?: SemesterId) => {
      setPreviewFile(file);
      bookmarks.recordRecent(
        file,
        overrideProgram ?? program,
        overrideSemester ?? semester
      );
    },
    [bookmarks, program, semester]
  );

  const handlePreviewSaved = React.useCallback(
    (entry: SavedFileEntry) => {
      const file: ResourceFile = {
        type: "file",
        name: entry.name,
        path: entry.path,
        url: entry.url,
        size: entry.size,
      };
      handlePreviewFile(file, entry.program, entry.semester);
    },
    [handlePreviewFile]
  );

  const handleShareLink = React.useCallback(async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("program", program);
    url.searchParams.set("sem", semester);
    if (searchQuery.trim()) url.searchParams.set("q", searchQuery);
    else url.searchParams.delete("q");

    try {
      await navigator.clipboard.writeText(url.toString());
      toast.success("Semester link copied to clipboard");
    } catch {
      toast.error("Could not copy link");
    }
  }, [program, semester, searchQuery]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (previewFile) return;

      if (e.key === "Escape") {
        if (document.activeElement === searchInputRef.current) {
          if (searchQuery) {
            setSearchQuery("");
          } else {
            searchInputRef.current?.blur();
          }
          return;
        }
        if (searchQuery) {
          setSearchQuery("");
          return;
        }
        if (explorer.selectedPaths.size > 0) {
          explorer.clearSelection();
        }
        return;
      }

      if (isEditable || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === "e") {
        e.preventDefault();
        explorer.toggleExpandAll();
        return;
      }

      if (lower === "p") {
        e.preventDefault();
        updateParams({ program: program === "bca" ? "bba" : "bca", q: "" });
        return;
      }

      if (lower === "d" && explorer.selectedPaths.size > 0 && !explorer.downloadingKey) {
        e.preventDefault();
        explorer.downloadSelection();
        return;
      }

      const semIndex = Number(e.key) - 1;
      if (semIndex >= 0 && semIndex < SEMESTERS.length) {
        e.preventDefault();
        updateParams({ sem: SEMESTERS[semIndex].id, q: "" });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchQuery, explorer, previewFile, program, updateParams]);

  const handleProgramChange = (val: string) => {
    updateParams({ program: val as ProgramId, q: "" });
  };

  const handleSemesterChange = (val: string) => {
    updateParams({ sem: val as SemesterId, q: "" });
  };

  const footerUpdated = explorer.lastUpdated
    ? `Updated ${explorer.lastUpdated}`
    : "Class Resources";

  const zippingSelected = explorer.downloadingKey === "selection";

  return (
    <Layout
      title="Class Resources"
      pageTitle={`${program.toUpperCase()} ${semester.toUpperCase()} Semester`}
      footerRight={footerUpdated}
    >
      <div className="space-y-6">
        <div role="status" aria-live="polite" className="sr-only">
          {explorer.loading
            ? `Loading ${program.toUpperCase()} ${semester} semester resources`
            : searchQuery.trim()
              ? `Filtered ${program.toUpperCase()} ${semester} semester for ${searchQuery.trim()}`
              : `Showing ${explorer.totalFiles} files for ${program.toUpperCase()} ${semester} semester`}
        </div>

        {/* Page Heading + Program & Semester Selectors */}
        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">
                Academic Resources
              </h1>
              <Badge variant="secondary" className="font-mono text-xs">
                {program.toUpperCase()} · {semester.toUpperCase()} SEM
              </Badge>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleShareLink}
                    aria-label="Copy link to current semester"
                    className="size-7"
                  >
                    <Share2 className="size-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy shareable link</TooltipContent>
              </Tooltip>
            </div>
            <p className="text-sm text-muted-foreground">
              Browse {program.toUpperCase()} syllabus, lecture notes, assignments, and past question papers.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="w-32 sm:w-36">
              <Select value={program} onValueChange={handleProgramChange}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SelectTrigger aria-label="Select program" className="h-9 font-medium">
                      <SelectValue placeholder="Program" />
                    </SelectTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Select degree program</TooltipContent>
                </Tooltip>
                <SelectContent>
                  {PROGRAMS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:hidden flex-1 min-w-[160px]">
              <Select value={semester} onValueChange={handleSemesterChange}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SelectTrigger aria-label="Select semester" className="w-full h-9">
                      <SelectValue placeholder="Select semester" />
                    </SelectTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Select semester</TooltipContent>
                </Tooltip>
                <SelectContent>
                  {SEMESTERS.map((sem) => (
                    <SelectItem key={sem.id} value={sem.id}>
                      {sem.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="hidden md:block">
              <Tabs value={semester} onValueChange={handleSemesterChange}>
                <TabsList className="h-9">
                  {SEMESTERS.map((sem) => (
                    <Tooltip key={sem.id}>
                      <TooltipTrigger asChild>
                        <TabsTrigger
                          value={sem.id}
                          className="text-xs px-3"
                        >
                          {sem.short}
                        </TabsTrigger>
                      </TooltipTrigger>
                      <TooltipContent>View {sem.label} resources</TooltipContent>
                    </Tooltip>
                  ))}
                </TabsList>
              </Tabs>
            </div>
          </div>
        </div>

        <Separator />

        {/* Toolbar: Search + Expand All */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by file, folder, or topic (e.g. ml mod 1)..."
              aria-label="Search resources"
              className="h-9 pl-8 pr-28"
            />
            {searchQuery ? (
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-normal">
                  {explorer.matchCount} {explorer.matchCount === 1 ? "match" : "matches"}
                </Badge>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Clear search (Esc)</TooltipContent>
                </Tooltip>
              </div>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
              >
                /
              </kbd>
            )}
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant={globalSearch ? "default" : "outline"}
                onClick={() => setGlobalSearch((prev) => !prev)}
                aria-pressed={globalSearch}
                className="h-9 px-2.5 text-xs shrink-0"
              >
                <Globe className="size-3.5" />
                <span className="hidden sm:inline">All sems</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {globalSearch
                ? `Searching all ${program.toUpperCase()} semesters`
                : `Search across all ${program.toUpperCase()} semesters`}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                onClick={explorer.toggleExpandAll}
                aria-label={
                  explorer.allExpanded
                    ? "Collapse all folders"
                    : "Expand all folders"
                }
                className="size-9 shrink-0"
              >
                {explorer.allExpanded ? (
                  <ChevronsDownUp className="size-4" />
                ) : (
                  <ChevronsUpDown className="size-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {explorer.allExpanded
                ? "Collapse all folders (E)"
                : "Expand all folders (E)"}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Floating Bottom Selection Action Bar */}
        <AnimatePresence>
          {explorer.selectedPaths.size > 0 && (
            <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                className="pointer-events-auto w-full max-w-xl flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card/95 backdrop-blur px-4 py-2.5 shadow-lg"
              >
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="default">{explorer.selectedPaths.size}</Badge>
                  <span className="font-medium">
                    file{explorer.selectedPaths.size === 1 ? "" : "s"} selected
                  </span>
                  {explorer.selectedTotalSize > 0 && (
                    <span className="hidden sm:inline text-xs text-muted-foreground tabular-nums">
                      · {formatBytes(explorer.selectedTotalSize)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        onClick={explorer.clearSelection}
                        className="h-8 text-xs"
                      >
                        <X className="size-3.5" />
                        <span>Clear</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Clear selected files</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        disabled={Boolean(explorer.downloadingKey)}
                        onClick={explorer.downloadSelection}
                        className="h-8 text-xs"
                      >
                        {zippingSelected ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Download className="size-3.5" />
                        )}
                        <span>
                          {zippingSelected ? "Zipping…" : "Download selected (.zip)"}
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Download selected files as .zip</TooltipContent>
                  </Tooltip>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Pinned & Recently Viewed */}
        <PinnedSection
          pins={bookmarks.pins}
          recents={bookmarks.recents}
          onPreviewFile={handlePreviewSaved}
          onUnpin={(file) => bookmarks.togglePin(file, program, semester)}
          onClearRecents={bookmarks.clearRecents}
        />

        {/* Cross-Semester Global Search Results */}
        {globalSearch && searchQuery.trim() ? (
          <div className="rounded-lg border bg-card overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b bg-muted/20 px-4 py-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Globe className="size-4 text-primary" />
                <span>
                  All {program.toUpperCase()} semesters
                </span>
                <Badge variant="secondary" className="text-[11px] font-normal">
                  {global.results.length}
                </Badge>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setGlobalSearch(false)}
                className="h-7 px-2.5 text-xs"
              >
                Current sem only
              </Button>
            </div>
            {global.loading ? (
              <div className="p-4 space-y-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ) : global.results.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No matching files found across {program.toUpperCase()} semesters.
              </div>
            ) : (
              <div className="divide-y">
                {global.results.slice(0, 50).map((hit) => {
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
                        onClick={() =>
                          handlePreviewFile(hit.file, program, hit.semester)
                        }
                        className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                      >
                        <FileIcon className={`size-4 shrink-0 ${meta.colorClass}`} />
                        <span className="truncate font-medium">
                          {hit.file.name}
                        </span>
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
                          onClick={() => {
                            updateParams({ sem: hit.semester });
                            setGlobalSearch(false);
                          }}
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
        ) : explorer.loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-28 w-full rounded-lg" />
            ))}
          </div>
        ) : explorer.error || !explorer.data ? (
          <Alert variant="destructive" className="p-6">
            <AlertTriangle className="size-5" />
            <AlertTitle className="text-base">Error loading files</AlertTitle>
            <AlertDescription className="mt-1">
              Unable to load semester index for {program.toUpperCase()} {semester}.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            {explorer.totalFiles > 0 && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${program}-${semester}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <TreeExplorerView
                    categories={explorer.categories}
                    searchQuery={searchQuery}
                    downloadingKey={explorer.downloadingKey}
                    pinnedPaths={bookmarks.pinnedPaths}
                    onToggleFolder={explorer.toggleFolder}
                    onToggleFiles={explorer.toggleFiles}
                    onDownloadCategory={explorer.downloadCategory}
                    onDownloadFolder={explorer.downloadFolder}
                    onPreviewFile={(file) => handlePreviewFile(file)}
                    onTogglePin={(file) =>
                      bookmarks.togglePin(file, program, semester)
                    }
                  />
                </motion.div>
              </AnimatePresence>
            )}
            <NoticeBanner
              program={program}
              semester={semester}
              totalFiles={explorer.totalFiles}
            />
          </>
        )}
      </div>

      <FilePreviewModal
        file={previewFile}
        filesList={explorer.allFiles}
        isPinned={previewFile ? bookmarks.pinnedPaths.has(previewFile.path) : false}
        onClose={() => setPreviewFile(null)}
        onSelectFile={(f) => handlePreviewFile(f)}
        onTogglePin={(f) => bookmarks.togglePin(f, program, semester)}
      />
    </Layout>
  );
}
