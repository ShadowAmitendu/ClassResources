import * as React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Github, GraduationCap, History, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/ThemeToggle";

interface LayoutProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  headerExtra?: React.ReactNode;
  footerRight?: string;
  children: React.ReactNode;
}

export function Layout({
  title = "Class Resources",
  subtitle,
  showBack = false,
  headerExtra,
  footerRight = "Class Resources",
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 w-full border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto max-w-4xl px-4">
          <div className="flex h-16 items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {showBack ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      className="-ml-2 rounded-full shrink-0"
                    >
                      <Link to="/" aria-label="Back to resources">
                        <ArrowLeft className="size-5" />
                      </Link>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Back to resources</TooltipContent>
                </Tooltip>
              ) : (
                <Link
                  to="/"
                  className="hidden sm:grid size-9 place-items-center rounded-lg bg-primary/10 text-primary shrink-0 hover:bg-primary/15 transition-colors"
                  aria-label="Class Resources Home"
                >
                  <GraduationCap className="size-5" />
                </Link>
              )}
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight truncate">
                {title}
              </h1>
            </div>

            {subtitle && (
              <Badge
                variant="secondary"
                className="hidden md:inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wider"
              >
                {subtitle}
              </Badge>
            )}

            <div className="flex items-center gap-1 shrink-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" asChild className="rounded-full">
                    <Link to="/about" aria-label="About this site">
                      <Info className="size-5" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>About</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" asChild className="rounded-full">
                    <Link to="/changelog" aria-label="Open changelog">
                      <History className="size-5" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Changelog</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" asChild className="rounded-full">
                    <a
                      href="https://github.com/ShadowAmitendu/ClassResources"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open GitHub repository"
                    >
                      <Github className="size-5" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>GitHub Repository</TooltipContent>
              </Tooltip>

              <Separator orientation="vertical" className="h-5 mx-1" />
              <ThemeToggle />
            </div>
          </div>
          {headerExtra}
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-6">
        {children}
      </main>

      <footer className="border-t bg-card/75 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="font-medium text-foreground/80">GitHub Pages</span>
            <span>•</span>
            <Link to="/about" className="hover:text-primary hover:underline underline-offset-4 transition-colors">
              About
            </Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-primary hover:underline underline-offset-4 transition-colors">
              Terms
            </Link>
            <span>•</span>
            <Link to="/changelog" className="hover:text-primary hover:underline underline-offset-4 transition-colors">
              Changelog
            </Link>
          </div>

          <a
            href="https://amitendu.me"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground/90 hover:text-primary hover:underline underline-offset-4 transition-colors"
          >
            Amitendu Bikash Dhusiya
          </a>

          <span className="text-muted-foreground/80">{footerRight}</span>
        </div>
      </footer>
    </div>
  );
}
