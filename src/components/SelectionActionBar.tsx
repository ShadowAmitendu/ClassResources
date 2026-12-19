import { AnimatePresence, motion } from "framer-motion";
import { Download, Loader2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SPRING_OVERLAY } from "@/lib/motion";
import { formatBytes } from "@/lib/resources";

interface SelectionActionBarProps {
  selectedCount: number;
  selectedTotalSize: number;
  downloadingKey: string | null;
  onClear: () => void;
  onDownload: () => void;
}

export function SelectionActionBar({
  selectedCount,
  selectedTotalSize,
  downloadingKey,
  onClear,
  onDownload,
}: SelectionActionBarProps) {
  const zippingSelected = downloadingKey === "selection";

  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={SPRING_OVERLAY}
            className="pointer-events-auto w-full max-w-xl flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card/95 backdrop-blur px-4 py-2.5 shadow-lg"
          >
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="default">{selectedCount}</Badge>
              <span className="font-medium">
                file{selectedCount === 1 ? "" : "s"} selected
              </span>
              {selectedTotalSize > 0 && (
                <span className="hidden sm:inline text-xs text-muted-foreground tabular-nums">
                  · {formatBytes(selectedTotalSize)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    onClick={onClear}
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
                    disabled={Boolean(downloadingKey)}
                    onClick={onDownload}
                    className="h-8 text-xs"
                  >
                    {zippingSelected ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Download className="size-3.5" />
                    )}
                    <span>
                      {zippingSelected ? "Zipping..." : "Download selected (.zip)"}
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
  );
}
