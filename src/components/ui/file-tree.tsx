import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Folder, FolderOpen } from "lucide-react";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface FileTreeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function FileTree({ className, children, ...props }: FileTreeProps) {
  return (
    <div
      role="tree"
      className={cn("flex flex-col gap-0.5 text-sm select-none", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface FileTreeFolderProps {
  name: string;
  checkbox?: React.ReactNode;
  badge?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

export function FileTreeFolder({
  name,
  checkbox,
  badge,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: FileTreeFolderProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  return (
    <Collapsible
      open={open}
      onOpenChange={handleOpenChange}
      className={cn("flex flex-col", className)}
    >
      <div className="group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/80">
        {checkbox}
        <CollapsibleTrigger asChild>
          <button
            type="button"
            role="treeitem"
            aria-expanded={open}
            className="flex flex-1 min-w-0 items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm cursor-pointer"
          >
            <motion.span
              key={open ? "open" : "closed"}
              initial={{ scale: 0.85, rotate: open ? -6 : 6 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              className="inline-flex shrink-0"
            >
              {open ? (
                <FolderOpen className="size-4 text-foreground" />
              ) : (
                <Folder className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              )}
            </motion.span>
            <span className="truncate flex-1">{name}</span>
            {badge}
          </button>
        </CollapsibleTrigger>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="ml-4 mt-0.5 flex flex-col gap-0.5 border-l border-border/80 pl-3">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Collapsible>
  );
}

interface FileTreeFileProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  name: string;
  checkbox?: React.ReactNode;
  icon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export function FileTreeFile({
  name,
  checkbox,
  icon,
  rightSlot,
  className,
  ...props
}: FileTreeFileProps) {
  return (
    <motion.div
      whileHover={{ x: 2 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cn(
        "group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground",
        className
      )}
    >
      {checkbox}
      <a
        role="treeitem"
        className="flex flex-1 min-w-0 items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        {...props}
      >
        {icon}
        <span className="truncate flex-1">{name}</span>
        {rightSlot}
      </a>
    </motion.div>
  );
}
