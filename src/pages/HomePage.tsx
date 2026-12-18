import * as React from "react";
import {
  AlertTriangle,
  ArrowUp,
  ChevronsDownUp,
  ChevronsUpDown,
  Folder,
  ListTree,
  Search,
  X,
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

  const handleViewToggle = () => {
    const next: ViewMode = viewMode === "folder" ? "tree" : "folder";
    setViewMode(next);
    localStorage.setItem("view-mode", next);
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

  const semesterNav = (
    <div className="pb-2.5">
      {/* Desktop Tabs */}
      <div className="hidden md:block">
        <Tabs
          value={semester}
          onValueChange={(val) => setSemester(val as SemesterId)}
        >
          <TabsList className="w-full grid grid-cols-8 h-9">
            {SEMESTERS.map((sem) => (
              <TabsTrigger key={sem.id} value={sem.id} className="text-xs uppercase tracking-wider">
                {sem.short}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Mobile Select */}
      <div className="md:hidden flex items-center justify-between gap-3 pt-1">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Semester
        </span>
        <Select
          value={semester}
          onValueChange={(val) => setSemester(val as SemesterId)}
        >
          <SelectTrigger className="w-44 h-9">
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
    </div>
  );

  const footerUpdated = data?.metadata?.lastUpdated
    ? `Updated ${data.metadata.lastUpdated}`
    : "Class Resources";

  return (
    <Layout
      title="Class Resources"
      subtitle={`${semester.toUpperCase()} SEMESTER`}
      headerExtra={semesterNav}
      footerRight={footerUpdated}
    >
      {/* Explorer Controls Bar */}
      <Card className="p-3 sm:p-4 mb-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Address / Breadcrumb Bar */}
          <div className="flex items-center gap-1.5 flex-1 min-w-0 rounded-lg border bg-muted/40 px-2 py-1 overflow-x-auto">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleUp}
              disabled={viewMode !== "folder" || explorerPath.length <= 1}
              aria-label="Up to parent folder"
              title="Up to parent folder"
              className="size-7 rounded-full shrink-0"
            >
              <ArrowUp className="size-4" />
            </Button>

            <nav
              aria-label="File path"
              className="flex items-center gap-1 text-xs whitespace-nowrap"
            >
              {viewMode === "folder" ? (
                explorerPath.map((level, idx) => {
                  const isLast = idx === explorerPath.length - 1;
                  return (
                    <React.Fragment key={`${level.name}-${idx}`}>
                      {isLast ? (
                        <span className="font-semibold text-foreground px-1.5 py-0.5">
                          {level.name}
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleBreadcrumbClick(idx)}
                            className="font-medium text-primary hover:bg-accent rounded px-1.5 py-0.5 transition-colors cursor-pointer"
                          >
                            {level.name}
                          </button>
                          <span className="text-muted-foreground select-none">/</span>
                        </>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <span className="font-semibold text-foreground px-1.5 py-0.5">
                  {semester.toUpperCase()} SEMESTER (Tree View)
                </span>
              )}
            </nav>
          </div>

          {/* Explorer Actions */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            {viewMode === "tree" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setExpandAllSignal((prev) => ({
                    open: !prev.open,
                    version: prev.version + 1,
                  }))
                }
                className="rounded-full"
              >
                {expandAllSignal.open ? (
                  <>
                    <ChevronsDownUp className="size-4" />
                    <span className="hidden sm:inline">Collapse all</span>
                  </>
                ) : (
                  <>
                    <ChevronsUpDown className="size-4" />
                    <span className="hidden sm:inline">Expand all</span>
                  </>
                )}
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleViewToggle}
              className="rounded-full"
              title={
                viewMode === "folder"
                  ? "Switch to Tree List View"
                  : "Switch to Folder View"
              }
            >
              {viewMode === "folder" ? (
                <>
                  <ListTree className="size-4" />
                  <span>Tree view</span>
                </>
              ) : (
                <>
                  <Folder className="size-4" />
                  <span>Folder view</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes, subjects, assignments..."
            aria-label="Search resources"
            className="pl-9 pr-9 rounded-full bg-muted/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </Card>

      {/* Main Content Area */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : error || !data ? (
        <Card className="p-8 text-center space-y-2 border-destructive/40">
          <AlertTriangle className="size-10 text-destructive mx-auto" />
          <h3 className="text-lg font-semibold">Error loading files</h3>
          <p className="text-sm text-muted-foreground">
            Make sure you ran <code>generate.py</code> before building.
          </p>
        </Card>
      ) : (
        <>
          {viewMode === "folder" ? (
            <FolderExplorerView
              currentLevel={currentLevel}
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
    </Layout>
  );
}
