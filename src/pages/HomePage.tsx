import * as React from "react";
import {
  AlertTriangle,
  ArrowUp,
  ChevronsDownUp,
  ChevronsUpDown,
  Folder,
  Home,
  ListTree,
  Search,
  X,
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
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
import {
  FolderExplorerView,
  type ExplorerItem,
  type ExplorerLevel,
} from "@/components/FolderExplorerView";
import { TreeExplorerView } from "@/components/TreeExplorerView";
import { NoticeBanner } from "@/components/NoticeBanner";
import {
  CATEGORIES,
  SEMESTERS,
  flattenFiles,
  resolveAssetUrl,
} from "@/lib/resources";
import type { SemesterData, SemesterId } from "@/types/resources";

type ViewMode = "folder" | "tree";

export function HomePage() {
  const [semester, setSemester] = React.useState<SemesterId>("7th");
  const [viewMode, setViewMode] = React.useState<ViewMode>(() => {
    const saved = localStorage.getItem("view-mode");
    return saved === "tree" || saved === "list" ? "tree" : "folder";
  });
  const [data, setData] = React.useState<SemesterData | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<boolean>(false);
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [explorerPath, setExplorerPath] = React.useState<ExplorerLevel[]>([]);
  const [expandAllSignal, setExpandAllSignal] = React.useState({
    open: false,
    version: 0,
  });

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setSearchQuery("");
    setExpandAllSignal({ open: false, version: 0 });

    fetch(`${resolveAssetUrl(`bca/data/${semester}.json`)}?t=${Date.now()}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SemesterData>;
      })
      .then((json) => {
        if (!active) return;
        setData(json);
        const rootItems: ExplorerItem[] = CATEGORIES.map((cat) => ({
          type: "dir",
          name: cat.title,
          path: cat.id,
          categoryIcon: cat.icon,
          children: json[cat.id] || [],
        }));
        setExplorerPath([
          { name: `${semester.toUpperCase()} SEMESTER`, items: rootItems },
        ]);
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
  }, [semester]);

  const handleViewChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem("view-mode", mode);
  };

  const handleOpenFolder = (folder: ExplorerItem) => {
    if (folder.type !== "dir") return;
    setExplorerPath((prev) => [
      ...prev,
      { name: folder.name, items: folder.children || [] },
    ]);
    setSearchQuery("");
  };

  const handleUp = () => {
    if (explorerPath.length > 1) {
      setExplorerPath((prev) => prev.slice(0, -1));
    }
  };

  const handleBreadcrumbClick = (idx: number) => {
    setExplorerPath((prev) => prev.slice(0, idx + 1));
    setSearchQuery("");
  };

  const totalFiles = React.useMemo(() => {
    if (!data) return 0;
    return CATEGORIES.reduce(
      (sum, cat) => sum + flattenFiles(data[cat.id] || []).length,
      0
    );
  }, [data]);

  const currentLevel: ExplorerLevel = explorerPath[explorerPath.length - 1] || {
    name: `${semester.toUpperCase()} SEMESTER`,
    items: [],
  };

  const footerUpdated = data?.metadata?.lastUpdated
    ? `Updated ${data.metadata.lastUpdated}`
    : "Class Resources";

  return (
    <Layout title="Class Resources" footerRight={footerUpdated}>
      <div className="space-y-6">
        {/* Page Heading + Semester Selector */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">
                Academic Resources
              </h1>
              <Badge variant="secondary" className="font-mono text-xs">
                {semester.toUpperCase()} SEM
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Browse BCA syllabus, lecture notes, assignments, and past question papers.
            </p>
          </div>

          {/* Mobile Semester Select */}
          <div className="md:hidden">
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

        <Separator />

        {/* Toolbar: Breadcrumbs + Search + View Switcher */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            {/* Breadcrumb Bar */}
            <div className="flex items-center gap-2 flex-1 min-w-0 rounded-lg border bg-muted/30 px-2.5 py-1.5 overflow-x-auto">
              {viewMode === "folder" && (
                <>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleUp}
                        disabled={explorerPath.length <= 1}
                        aria-label="Up to parent folder"
                        className="size-6 shrink-0"
                      >
                        <ArrowUp className="size-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Up to parent folder</TooltipContent>
                  </Tooltip>
                  <Separator orientation="vertical" className="h-4" />
                </>
              )}

              <Breadcrumb className="min-w-0">
                <BreadcrumbList className="flex-nowrap whitespace-nowrap text-xs sm:text-sm">
                  {viewMode === "folder" ? (
                    explorerPath.map((level, idx) => {
                      const isFirst = idx === 0;
                      const isLast = idx === explorerPath.length - 1;
                      return (
                        <React.Fragment key={`${level.name}-${idx}`}>
                          <BreadcrumbItem>
                            {isLast && !searchQuery.trim() ? (
                              <BreadcrumbPage className="inline-flex items-center gap-1.5">
                                {isFirst && <Home className="size-3.5" />}
                                <span>{level.name}</span>
                              </BreadcrumbPage>
                            ) : (
                              <BreadcrumbLink asChild>
                                <button
                                  type="button"
                                  onClick={() => handleBreadcrumbClick(idx)}
                                  className="inline-flex items-center gap-1.5 hover:text-foreground"
                                >
                                  {isFirst && <Home className="size-3.5" />}
                                  <span>{level.name}</span>
                                </button>
                              </BreadcrumbLink>
                            )}
                          </BreadcrumbItem>
                          {!isLast && <BreadcrumbSeparator />}
                        </React.Fragment>
                      );
                    })
                  ) : (
                    <>
                      <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                          <button
                            type="button"
                            onClick={() => handleViewChange("folder")}
                            className="inline-flex items-center gap-1.5 hover:text-foreground"
                          >
                            <Home className="size-3.5" />
                            <span>{semester.toUpperCase()} SEMESTER</span>
                          </button>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>Tree View</BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  )}

                  {searchQuery.trim() && (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>
                          Search: &ldquo;{searchQuery.trim()}&rdquo;
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  )}
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            {/* Search + View Switcher */}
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

              {viewMode === "tree" && (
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
              )}

              <Tabs
                value={viewMode}
                onValueChange={(v) => handleViewChange(v as ViewMode)}
              >
                <TabsList className="h-9">
                  <TabsTrigger value="folder" className="gap-1.5 text-xs px-2.5">
                    <Folder className="size-3.5" />
                    <span className="hidden sm:inline">Folder</span>
                  </TabsTrigger>
                  <TabsTrigger value="tree" className="gap-1.5 text-xs px-2.5">
                    <ListTree className="size-3.5" />
                    <span className="hidden sm:inline">Tree</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </div>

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
        ) : (
          <>
            {viewMode === "folder" ? (
              <FolderExplorerView
                semester={semester}
                currentLevel={currentLevel}
                isRoot={explorerPath.length <= 1}
                data={data}
                searchQuery={searchQuery}
                onOpenFolder={handleOpenFolder}
              />
            ) : (
              <TreeExplorerView
                semester={semester}
                data={data}
                searchQuery={searchQuery}
                expandAllSignal={expandAllSignal}
              />
            )}
            <NoticeBanner semester={semester} totalFiles={totalFiles} />
          </>
        )}
      </div>
    </Layout>
  );
}
