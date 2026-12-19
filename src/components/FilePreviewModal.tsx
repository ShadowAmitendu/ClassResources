import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileWarning,
  Loader2,
  Pin,
  PinOff,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DURATION_UI, EASE_OUT } from "@/lib/motion";
import { formatBytes, getFileMeta, resolveAssetUrl } from "@/lib/resources";
import type { ResourceFile } from "@/types/resources";

interface FilePreviewModalProps {
  file: ResourceFile | null;
  filesList: ResourceFile[];
  isPinned: boolean;
  onClose: () => void;
  onSelectFile: (file: ResourceFile) => void;
  onTogglePin: (file: ResourceFile) => void;
}

const IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg"]);
const TEXT_EXTS = new Set([
  "txt",
  "md",
  "c",
  "cpp",
  "h",
  "py",
  "java",
  "js",
  "ts",
  "tsx",
  "jsx",
  "html",
  "css",
  "json",
  "sql",
  "xml",
  "yml",
  "yaml",
  "csv",
]);

export function FilePreviewModal({
  file,
  filesList,
  isPinned,
  onClose,
  onSelectFile,
  onTogglePin,
}: FilePreviewModalProps) {
  const [textContent, setTextContent] = React.useState<string | null>(null);
  const [loadingText, setLoadingText] = React.useState(false);
  const [textError, setTextError] = React.useState(false);

  const currentIndex = React.useMemo(() => {
    if (!file) return -1;
    return filesList.findIndex((f) => f.path === file.path);
  }, [file, filesList]);

  const prevFile = currentIndex > 0 ? filesList[currentIndex - 1] : null;
  const nextFile =
    currentIndex >= 0 && currentIndex < filesList.length - 1
      ? filesList[currentIndex + 1]
      : null;

  const ext = file?.name.split(".").pop()?.toLowerCase() || "";
  const isPdf = ext === "pdf";
  const isImage = IMAGE_EXTS.has(ext);
  const isText = TEXT_EXTS.has(ext);
  const fileUrl = file ? resolveAssetUrl(file.url) : "";
  const meta = file ? getFileMeta(file.name) : null;

  React.useEffect(() => {
    if (!file || !isText) {
      setTextContent(null);
      setTextError(false);
      setLoadingText(false);
      return;
    }

    let active = true;
    setLoadingText(true);
    setTextError(false);
    fetch(fileUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((txt) => {
        if (active) setTextContent(txt);
      })
      .catch(() => {
        if (active) setTextError(true);
      })
      .finally(() => {
        if (active) setLoadingText(false);
      });

    return () => {
      active = false;
    };
  }, [file, fileUrl, isText]);

  React.useEffect(() => {
    if (!file) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft" && prevFile) {
        e.preventDefault();
        onSelectFile(prevFile);
      } else if (e.key === "ArrowRight" && nextFile) {
        e.preventDefault();
        onSelectFile(nextFile);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [file, prevFile, nextFile, onClose, onSelectFile]);

  const FileIcon = meta?.Icon;
  const sizeLabel = file ? formatBytes(file.size) : "";

  const handleCopyText = async () => {
    if (!textContent) return;
    try {
      await navigator.clipboard.writeText(textContent);
      toast.success("Copied file contents");
    } catch {
      toast.error("Could not copy contents");
    }
  };

  return (
    <AnimatePresence>
      {file && meta && FileIcon && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${file.name}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATION_UI, ease: EASE_OUT }}
          className="fixed inset-0 z-50 hidden sm:flex items-center justify-center bg-background/80 p-3 sm:p-6 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: DURATION_UI, ease: EASE_OUT }}
            className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/25 px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <FileIcon
              className={`size-4 shrink-0 ${meta.colorClass}`}
              fill="currentColor"
              fillOpacity={0.22}
            />
            <h2 className="truncate text-sm font-semibold">{file.name}</h2>
            <Badge variant="outline" className="hidden sm:inline-flex text-[10px] font-normal">
              {meta.ext}
            </Badge>
            {sizeLabel && (
              <span className="hidden sm:inline text-xs text-muted-foreground tabular-nums">
                {sizeLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {filesList.length > 1 && (
              <div className="hidden sm:flex items-center gap-1 mr-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="outline"
                      disabled={!prevFile}
                      onClick={() => prevFile && onSelectFile(prevFile)}
                      aria-label="Previous file"
                      className="size-8"
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <span className="inline-flex items-center gap-1">
                      <span>Previous file</span>
                      <ArrowLeft className="size-3" />
                    </span>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="outline"
                      disabled={!nextFile}
                      onClick={() => nextFile && onSelectFile(nextFile)}
                      aria-label="Next file"
                      className="size-8"
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <span className="inline-flex items-center gap-1">
                      <span>Next file</span>
                      <ArrowRight className="size-3" />
                    </span>
                  </TooltipContent>
                </Tooltip>
              </div>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant={isPinned ? "default" : "outline"}
                  onClick={() => onTogglePin(file)}
                  aria-label={isPinned ? "Unpin file" : "Pin file"}
                  className="size-8"
                >
                  {isPinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{isPinned ? "Unpin file" : "Pin for quick access"}</TooltipContent>
            </Tooltip>

            {isText && textContent && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopyText}
                    className="h-8 px-2.5 text-xs"
                  >
                    <Copy className="size-3.5" />
                    <span className="hidden sm:inline">Copy</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy text contents</TooltipContent>
              </Tooltip>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="sm" asChild className="h-8 px-2.5 text-xs">
                  <a href={fileUrl} download={file.name}>
                    <Download className="size-3.5" />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download {file.name}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="outline" asChild className="size-8">
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open in new tab"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Open in new tab</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="size-8"
                >
                  <X className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Close (Esc)</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Body */}
        <div className="relative flex-1 overflow-auto bg-muted/15">
          {isPdf ? (
            <iframe
              src={fileUrl}
              title={file.name}
              className="h-full w-full border-0"
            />
          ) : isImage ? (
            <div className="flex min-h-full items-center justify-center p-4">
              <img
                src={fileUrl}
                alt={file.name}
                className="max-h-[76vh] max-w-full rounded border bg-background object-contain shadow-sm"
              />
            </div>
          ) : isText ? (
            loadingText ? (
              <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                <span>Loading preview…</span>
              </div>
            ) : textError || textContent === null ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <FileWarning className="size-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Unable to load inline text preview.
                </p>
                <Button size="sm" asChild>
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-3.5" />
                    <span>Open file</span>
                  </a>
                </Button>
              </div>
            ) : (
              <pre className="p-4 font-mono text-xs leading-relaxed text-foreground whitespace-pre-wrap break-words">
                {textContent}
              </pre>
            )
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <FileIcon className={`size-10 ${meta.colorClass}`} />
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  Inline preview isn&apos;t available for .{ext || "this"} files
                </p>
                <p className="text-xs text-muted-foreground">
                  Download the file or open it in a new browser tab.
                </p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Button size="sm" asChild>
                  <a href={fileUrl} download={file.name}>
                    <Download className="size-3.5" />
                    <span>Download {sizeLabel ? `(${sizeLabel})` : ""}</span>
                  </a>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-3.5" />
                    <span>Open in new tab</span>
                  </a>
                </Button>
              </div>
            </div>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
