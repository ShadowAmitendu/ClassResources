import * as React from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ChevronsDownUp,
  ChevronsUpDown,
  Globe,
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
import { GlobalSearchResults } from "@/components/GlobalSearchResults";
import { NoticeBanner } from "@/components/NoticeBanner";
import { PinnedSection } from "@/components/PinnedSection";
import { SelectionActionBar } from "@/components/SelectionActionBar";
import { TreeExplorerView } from "@/components/TreeExplorerView";
import { useHomeShortcuts } from "@/hooks/useHomeShortcuts";
import { useStudyBookmarks, type SavedFileEntry } from "@/hooks/useStudyBookmarks";
import { PROGRAMS, SEMESTERS, resolveAssetUrl } from "@/lib/resources";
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
      bookmarks.recordRecent(
        file,
        overrideProgram ?? program,
        overrideSemester ?? semester
      );
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(max-width: 639px)").matches
      ) {
        window.open(resolveAssetUrl(file.url), "_blank", "noopener,noreferrer");
        return;
      }
      setPreviewFile(file);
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

  useHomeShortcuts({
    searchInputRef,
    searchQuery,
    previewOpen: Boolean(previewFile),
    program,
    selectedCount: explorer.selectedPaths.size,
    downloadingKey: explorer.downloadingKey,
    onSearchChange: setSearchQuery,
    onClearSelection: explorer.clearSelection,
    onToggleExpandAll: explorer.toggleExpandAll,
    onDownloadSelection: explorer.downloadSelection,
    onUpdateParams: updateParams,
  });

  const handleProgramChange = (val: string) => {
    updateParams({ program: val as ProgramId, q: "" });
  };

  const handleSemesterChange = (val: string) => {
    updateParams({ sem: val as SemesterId, q: "" });
  };

  const footerUpdated = explorer.lastUpdated
    ? `Updated ${explorer.lastUpdated}`
    : "Class Resources";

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

        <SelectionActionBar
          selectedCount={explorer.selectedPaths.size}
          selectedTotalSize={explorer.selectedTotalSize}
          downloadingKey={explorer.downloadingKey}
          onClear={explorer.clearSelection}
          onDownload={explorer.downloadSelection}
        />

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
          <GlobalSearchResults
            program={program}
            loading={global.loading}
            results={global.results}
            onCloseGlobal={() => setGlobalSearch(false)}
            onPreviewFile={handlePreviewFile}
            onJumpToSemester={(sem) => {
              updateParams({ sem });
              setGlobalSearch(false);
            }}
          />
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
