import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ChevronsDownUp,
  ChevronsUpDown,
  Download,
  Home,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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
import { TreeExplorerView } from "@/components/TreeExplorerView";
import { NoticeBanner } from "@/components/NoticeBanner";
import { ResourceSubmissionForm } from "@/components/ResourceSubmissionForm";
import {
  CATEGORIES,
  PROGRAMS,
  SEMESTERS,
  downloadSelectedZip,
  flattenFiles,
  resolveAssetUrl,
} from "@/lib/resources";
import type {
  ProgramId,
  ResourceFile,
  SemesterData,
  SemesterId,
} from "@/types/resources";

export function HomePage() {
  const [program, setProgram] = React.useState<ProgramId>("bca");
  const [semester, setSemester] = React.useState<SemesterId>("7th");
  const [data, setData] = React.useState<SemesterData | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<boolean>(false);
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [selectedPaths, setSelectedPaths] = React.useState<Set<string>>(
    () => new Set()
  );
  const [zippingSelected, setZippingSelected] = React.useState<boolean>(false);
  const [expandAllSignal, setExpandAllSignal] = React.useState({
    open: false,
    version: 0,
  });

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setSearchQuery("");
    setSelectedPaths(new Set());
    setExpandAllSignal({ open: false, version: 0 });

    fetch(`${resolveAssetUrl(`${program}/data/${semester}.json`)}?t=${Date.now()}`)
      .then((res) => {
        if (res.status === 404) {
          return {
            syllabus: [],
            notes: [],
            assignments: [],
            "question-papers": [],
          } as SemesterData;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SemesterData>;
      })
      .then((json) => {
        if (!active) return;
        setData(json);
      })
      .catch((err) => {
        console.error(err);
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [program, semester]);

  const handleToggleFiles = React.useCallback(
    (paths: string[], select: boolean) => {
      setSelectedPaths((prev) => {
        const next = new Set(prev);
        for (const p of paths) {
          if (select) next.add(p);
          else next.delete(p);
        }
        return next;
      });
    },
    []
  );

  const allSemesterFiles = React.useMemo(() => {
    if (!data) return [] as ResourceFile[];
    return CATEGORIES.flatMap((cat) => flattenFiles(data[cat.id] || []));
  }, [data]);

  const totalFiles = allSemesterFiles.length;

  const handleDownloadSelected = async () => {
    if (zippingSelected || selectedPaths.size === 0) return;
    const filesToDownload = allSemesterFiles.filter((f) =>
      selectedPaths.has(f.path)
    );
    if (!filesToDownload.length) return;

    setZippingSelected(true);
    try {
      const ok = await downloadSelectedZip(
        `selected_${program}_${semester}_sem.zip`,
        filesToDownload
      );
      if (ok) {
        toast.success(
          `Downloaded ${filesToDownload.length} selected file${
            filesToDownload.length === 1 ? "" : "s"
          }`
        );
      }
    } catch (err) {
      console.error(err);
      toast.error("Error zipping selected files");
    } finally {
      setZippingSelected(false);
    }
  };

  const footerUpdated = data?.metadata?.lastUpdated
    ? `Updated ${data.metadata.lastUpdated}`
    : "Class Resources";

  return (
    <Layout title="Class Resources" footerRight={footerUpdated}>
      <div className="space-y-6">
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
            </div>
            <p className="text-sm text-muted-foreground">
              Browse {program.toUpperCase()} syllabus, lecture notes, assignments, and past question papers.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Program Switcher (BCA / BBA) */}
            <Tabs
              value={program}
              onValueChange={(val) => setProgram(val as ProgramId)}
            >
              <TabsList className="h-9">
                {PROGRAMS.map((p) => (
                  <TabsTrigger
                    key={p.id}
                    value={p.id}
                    className="text-xs px-3.5 font-medium"
                  >
                    {p.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Mobile Semester Select */}
            <div className="md:hidden flex-1 min-w-[160px]">
              <Select
                value={semester}
                onValueChange={(val) => setSemester(val as SemesterId)}
              >
                <SelectTrigger className="w-full h-9">
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {SEMESTERS.map((sem) => (
                    <SelectItem key={sem.id} value={sem.id}>
                      {sem.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Desktop Semester Tabs */}
            <div className="hidden md:block">
              <Tabs
                value={semester}
                onValueChange={(val) => setSemester(val as SemesterId)}
              >
                <TabsList className="h-9">
                  {SEMESTERS.map((sem) => (
                    <TabsTrigger
                      key={sem.id}
                      value={sem.id}
                      className="text-xs px-3"
                    >
                      {sem.short}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>
          </div>
        </div>

        <Separator />

        {/* Toolbar: Breadcrumbs + Search + Expand All */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-1 min-w-0 rounded-lg border bg-muted/30 px-3 py-1.5">
            <Breadcrumb className="min-w-0 flex-1 overflow-hidden">
              <BreadcrumbList className="flex-nowrap whitespace-nowrap text-xs sm:text-sm">
                <BreadcrumbItem className="shrink-0">
                  <BreadcrumbPage className="inline-flex items-center gap-1.5">
                    <Home className="size-3.5 shrink-0" />
                    <span>{program.toUpperCase()}</span>
                  </BreadcrumbPage>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="shrink-0">
                  <BreadcrumbPage>{semester.toUpperCase()} SEMESTER</BreadcrumbPage>
                </BreadcrumbItem>

                {searchQuery.trim() && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem className="min-w-0">
                      <BreadcrumbPage className="truncate max-w-[180px] sm:max-w-[260px]">
                        Search: &ldquo;{searchQuery.trim()}&rdquo;
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter files..."
                aria-label="Search resources"
                className="h-9 pl-8 pr-8"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    setExpandAllSignal((prev) => ({
                      open: !prev.open,
                      version: prev.version + 1,
                    }))
                  }
                  aria-label={
                    expandAllSignal.open
                      ? "Collapse all folders"
                      : "Expand all folders"
                  }
                  className="size-9 shrink-0"
                >
                  {expandAllSignal.open ? (
                    <ChevronsDownUp className="size-4" />
                  ) : (
                    <ChevronsUpDown className="size-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {expandAllSignal.open
                  ? "Collapse all folders"
                  : "Expand all folders"}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Selection Action Bar */}
        <AnimatePresence>
          {selectedPaths.size > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card/95 backdrop-blur px-4 py-2.5 shadow-md"
            >
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="default">{selectedPaths.size}</Badge>
                <span className="font-medium">
                  file{selectedPaths.size === 1 ? "" : "s"} selected
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedPaths(new Set())}
                  className="h-8 text-xs"
                >
                  <X className="size-3.5" />
                  <span>Clear</span>
                </Button>
                <Button
                  size="sm"
                  disabled={zippingSelected}
                  onClick={handleDownloadSelected}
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
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-28 w-full rounded-lg" />
            ))}
          </div>
        ) : error || !data ? (
          <Alert variant="destructive" className="p-6">
            <AlertTriangle className="size-5" />
            <AlertTitle className="text-base">Error loading files</AlertTitle>
            <AlertDescription className="mt-1">
              Make sure you ran <code>generate.py</code> before building.
            </AlertDescription>
          </Alert>
        ) : program === "bba" && totalFiles === 0 ? (
          <div className="space-y-4">
            <NoticeBanner
              program={program}
              semester={semester}
              totalFiles={totalFiles}
            />
            <ResourceSubmissionForm
              defaultProgram="bba"
              defaultSemester={semester}
            />
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${program}-${semester}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <TreeExplorerView
                  semester={semester}
                  data={data}
                  searchQuery={searchQuery}
                  expandAllSignal={expandAllSignal}
                  selectedPaths={selectedPaths}
                  onToggleFiles={handleToggleFiles}
                />
              </motion.div>
            </AnimatePresence>
            <NoticeBanner
              program={program}
              semester={semester}
              totalFiles={totalFiles}
            />
          </>
        )}
      </div>
    </Layout>
  );
}
