import JSZip from "jszip";
import { saveAs } from "file-saver";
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
import type {
  CategoryId,
  ProgramId,
  ResourceFile,
  ResourceNode,
  SemesterId,
} from "@/types/resources";

export const PROGRAMS: { id: ProgramId; label: string; fullName: string }[] = [
  { id: "bca", label: "BCA", fullName: "Bachelor of Computer Applications" },
  { id: "bba", label: "BBA", fullName: "Bachelor of Business Administration" },
];

export const SEMESTERS: { id: SemesterId; label: string; short: string }[] = [
  { id: "1st", label: "1ST SEMESTER", short: "1st" },
  { id: "2nd", label: "2ND SEMESTER", short: "2nd" },
  { id: "3rd", label: "3RD SEMESTER", short: "3rd" },
  { id: "4th", label: "4TH SEMESTER", short: "4th" },
  { id: "5th", label: "5TH SEMESTER", short: "5th" },
  { id: "6th", label: "6TH SEMESTER", short: "6th" },
  { id: "7th", label: "7TH SEMESTER", short: "7th" },
  { id: "8th", label: "8TH SEMESTER", short: "8th" },
];

export const CATEGORIES: {
  id: CategoryId;
  title: string;
  icon: LucideIcon;
}[] = [
  { id: "syllabus", title: "Syllabus", icon: BookOpen },
  { id: "notes", title: "Lecture notes", icon: NotebookText },
  { id: "assignments", title: "Assignments", icon: ClipboardList },
  { id: "question-papers", title: "Question papers", icon: HelpCircle },
];

export function flattenFiles(items: ResourceNode[]): ResourceFile[] {
  return items.flatMap((item) =>
    item.type === "file"
      ? [item]
      : item.type === "dir"
        ? flattenFiles(item.children)
        : []
  );
}

export function resolveAssetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const cleanRel = relativePath.startsWith("/")
    ? relativePath.slice(1)
    : relativePath;
  return `${normalizedBase}${cleanRel}`;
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

export async function downloadSelectedZip(
  zipName: string,
  files: ResourceFile[]
): Promise<boolean> {
  if (!files.length) return false;

  const zip = new JSZip();
  await Promise.all(
    files.map(async (f) => {
      try {
        const res = await fetch(resolveAssetUrl(f.path));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const parts = f.path.split("/");
        const semIdx = parts.indexOf("semesters");
        const archivePath =
          semIdx >= 0 ? parts.slice(semIdx + 2).join("/") : f.name;
        zip.file(archivePath || f.name, blob);
      } catch (err) {
        console.error("Skipped:", f.name, err);
      }
    })
  );

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, zipName);
  return true;
}

export async function downloadCategoryZip(
  categoryId: CategoryId,
  semester: SemesterId,
  nodes: ResourceNode[]
): Promise<boolean> {
  const files = flattenFiles(nodes);
  return downloadSelectedZip(`${categoryId}_${semester}_sem.zip`, files);
}
