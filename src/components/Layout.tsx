import * as React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, GraduationCap, History, Info } from "lucide-react";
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

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.091-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.272.098-2.65 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0 1 12 6.344c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.378.202 2.397.1 2.65.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.338-.012 2.419-.012 2.747 0 .268.18.579.688.481A10.001 10.001 0 0 0 22 12c0-5.523-4.477-10-10-10Z" />
    </svg>
  );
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
                      <GitHubIcon className="size-5" />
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
