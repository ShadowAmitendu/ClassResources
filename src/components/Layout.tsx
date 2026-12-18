import * as React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, BookMarked, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

interface LayoutProps {
  title?: string;
  showBack?: boolean;
  footerRight?: string;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { to: "/", label: "Resources" },
  { to: "/about", label: "About" },
  { to: "/changelog", label: "Changelog" },
  { to: "/terms", label: "Terms" },
];

export function Layout({
  title = "Class Resources",
  showBack = false,
  footerRight = "Class Resources",
  children,
}: LayoutProps) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              {showBack ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      className="-ml-2 size-8 shrink-0"
                    >
                      <Link to="/" aria-label="Back to resources">
                        <motion.span
                          whileHover={{ x: -2 }}
                          whileTap={{ scale: 0.9 }}
                          transition={{ type: "spring", stiffness: 400, damping: 20 }}
                          className="inline-flex"
                        >
                          <ArrowLeft className="size-4" />
                        </motion.span>
                      </Link>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Back to resources</TooltipContent>
                </Tooltip>
              ) : null}

              <Link
                to="/"
                className="group flex items-center gap-2 font-semibold tracking-tight text-sm sm:text-base truncate"
              >
                <motion.span
                  whileHover={{ rotate: -8, scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 350, damping: 18 }}
                  className="inline-flex shrink-0"
                >
                  <BookMarked className="size-4.5" />
                </motion.span>
                <span className="truncate">{title}</span>
              </Link>
            </div>

            <nav className="hidden md:flex items-center gap-5 text-sm">
              {NAV_LINKS.map((link) => {
                const active =
                  link.to === "/"
                    ? pathname === "/" || pathname === "/index.html"
                    : pathname.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      "relative py-1 transition-colors hover:text-foreground",
                      active
                        ? "font-medium text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {link.label}
                    {active && (
                      <motion.span
                        layoutId="active-nav-indicator"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-foreground"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" asChild className="size-8">
                  <a
                    href="https://github.com/ShadowAmitendu/ClassResources"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open GitHub repository"
                  >
                    <motion.span
                      whileHover={{ scale: 1.15, rotate: 6 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                      className="inline-flex"
                    >
                      <Github className="size-4" />
                    </motion.span>
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>GitHub Repository</TooltipContent>
            </Tooltip>

            <Separator orientation="vertical" className="h-4 mx-1" />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t py-6">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p className="text-center sm:text-left">
            Built by{" "}
            <a
              href="https://amitendu.me"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              Amitendu Bikash Dhusiya
            </a>
            . Hosted on GitHub Pages.
          </p>

          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
            <Link to="/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link to="/changelog" className="hover:text-foreground transition-colors">
              Changelog
            </Link>
            <Separator orientation="vertical" className="h-3.5 hidden sm:block" />
            <span className="hidden sm:inline">{footerRight}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
