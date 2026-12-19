import {
  FileText,
  FileSpreadsheet,
  Presentation,
  FileArchive,
  FileImage,
  FileCode2,
  File,
  BookOpen,
  NotebookText,
  ClipboardList,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";
import manifest from "../../resources.manifest.json";
import type {
  CategoryId,
  ProgramId,
  ResourceFile,
  ResourceNode,
  SemesterData,
  SemesterId,
} from "@/types/resources";

export const GITHUB_REPO_URL = manifest.githubRepoUrl;
export const BLANK_SUBMISSION_ISSUE_URL = `${GITHUB_REPO_URL}/issues/new?template=resource-submission.yml`;

export const PROGRAMS = manifest.programs as {
  id: ProgramId;
  label: string;
  fullName: string;
}[];

export const SEMESTERS = manifest.semesters as {
  id: SemesterId;
  label: string;
  short: string;
}[];

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  syllabus: BookOpen,
  notes: NotebookText,
  assignments: ClipboardList,
  "question-papers": HelpCircle,
};

export const CATEGORIES: {
  id: CategoryId;
  title: string;
  icon: LucideIcon;
}[] = (manifest.categories as { id: CategoryId; title: string }[]).map((c) => ({
  ...c,
  icon: CATEGORY_ICONS[c.id],
}));

export interface SubmissionIssueParams {
  program: ProgramId;
  semester: SemesterId;
  category: string;
  subject: string;
  details: string;
}

export function buildSubmissionIssueUrl({
  program,
  semester,
  category,
  subject,
  details,
}: SubmissionIssueParams): string {
  const params = new URLSearchParams({
    template: "resource-submission.yml",
    title: `[Resource] [${program.toUpperCase()} ${semester}] ${subject}`,
    program: program.toUpperCase(),
    semester,
    category,
    subject,
    resources: details,
  });
  return `${GITHUB_REPO_URL}/issues/new?${params.toString()}`;
}

export function flattenFiles(items: ResourceNode[]): ResourceFile[] {
  return items.flatMap((item) =>
    item.type === "file"
      ? [item]
      : item.type === "dir"
        ? flattenFiles(item.children)
        : []
  );
}

export function resolveAssetUrl(
  relativePath: string,
  baseUrl: string = import.meta.env.BASE_URL || manifest.base || "/"
): string {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const cleanRel = relativePath.startsWith("/")
    ? relativePath.slice(1)
    : relativePath;
  return `${normalizedBase}${cleanRel}`;
}

export interface FetchAdapter {
  (url: string): Promise<Response>;
}

export interface SaveArchiveAdapter {
  (blob: Blob, filename: string): void;
}

export interface ResourceAdapters {
  fetchResource?: FetchAdapter;
  saveArchive?: SaveArchiveAdapter;
  baseUrl?: string;
  now?: () => number;
}

const defaultFetchAdapter: FetchAdapter = (url) => fetch(url);
const defaultSaveAdapter: SaveArchiveAdapter = async (blob, filename) => {
  const { saveAs } = await import("file-saver");
  saveAs(blob, filename);
};

export function formatBytes(bytes?: number): string {
  if (bytes === undefined || bytes === null || Number.isNaN(bytes) || bytes < 0) {
    return "";
  }
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export function emptySemesterData(): SemesterData {
  return {
    syllabus: [],
    notes: [],
    assignments: [],
    "question-papers": [],
  };
}

export async function loadSemesterIndex(
  program: ProgramId,
  semester: SemesterId,
  adapters: Pick<ResourceAdapters, "fetchResource" | "baseUrl" | "now"> = {}
): Promise<SemesterData> {
  const fetchResource = adapters.fetchResource ?? defaultFetchAdapter;
  const now = adapters.now ?? Date.now;
  const url = `${resolveAssetUrl(`${program}/data/${semester}.json`, adapters.baseUrl)}?t=${now()}`;
  const res = await fetchResource(url);
  if (res.status === 404) {
    return emptySemesterData();
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const contentType = res.headers.get("content-type") || "";
  if (contentType && !contentType.includes("json")) {
    return emptySemesterData();
  }
  try {
    return (await res.json()) as SemesterData;
  } catch {
    return emptySemesterData();
  }
}

export function extractArchivePath(file: ResourceFile): string {
  const parts = file.path.split("/");
  const semIdx = parts.indexOf("semesters");
  return semIdx >= 0 ? parts.slice(semIdx + 2).join("/") : file.name;
}

export async function downloadResourcesZip(
  zipName: string,
  files: ResourceFile[],
  adapters: Pick<ResourceAdapters, "fetchResource" | "saveArchive" | "baseUrl"> = {}
): Promise<boolean> {
  if (!files.length) return false;

  const fetchResource = adapters.fetchResource ?? defaultFetchAdapter;
  const saveArchive = adapters.saveArchive ?? defaultSaveAdapter;

  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  await Promise.all(
    files.map(async (f) => {
      try {
        const res = await fetchResource(resolveAssetUrl(f.path, adapters.baseUrl));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        zip.file(extractArchivePath(f) || f.name, blob);
      } catch (err) {
        console.error("Skipped:", f.name, err);
      }
    })
  );

  const content = await zip.generateAsync({ type: "blob" });
  saveArchive(content, zipName);
  return true;
}

export interface FileTypeMeta {
  Icon: LucideIcon;
  colorClass: string;
  badgeClass: string;
  ext: string;
}

export function getFileMeta(filename: string): FileTypeMeta {
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  const label = ext ? ext.toUpperCase() : "FILE";

  if (ext === "pdf") {
    return {
      Icon: FileText,
      colorClass: "text-red-500 dark:text-red-400",
      badgeClass: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
      ext: label,
    };
  }
  if (ext === "doc" || ext === "docx") {
    return {
      Icon: FileText,
      colorClass: "text-blue-500 dark:text-blue-400",
      badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      ext: label,
    };
  }
  if (ext === "xls" || ext === "xlsx" || ext === "csv") {
    return {
      Icon: FileSpreadsheet,
      colorClass: "text-emerald-600 dark:text-emerald-400",
      badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      ext: label,
    };
  }
  if (ext === "ppt" || ext === "pptx") {
    return {
      Icon: Presentation,
      colorClass: "text-amber-500 dark:text-amber-400",
      badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      ext: label,
    };
  }
  if (ext === "zip" || ext === "rar" || ext === "7z") {
    return {
      Icon: FileArchive,
      colorClass: "text-yellow-600 dark:text-yellow-400",
      badgeClass: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
      ext: label,
    };
  }
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext)) {
    return {
      Icon: FileImage,
      colorClass: "text-purple-500 dark:text-purple-400",
      badgeClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
      ext: label,
    };
  }
  if (["html", "css", "js", "ts", "tsx", "py", "java", "c", "cpp", "json"].includes(ext)) {
    return {
      Icon: FileCode2,
      colorClass: "text-teal-600 dark:text-teal-400",
      badgeClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
      ext: label,
    };
  }

  return {
    Icon: File,
    colorClass: "text-muted-foreground",
    badgeClass: "bg-muted text-muted-foreground border-border",
    ext: label,
  };
}
