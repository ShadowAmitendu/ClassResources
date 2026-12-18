import * as React from "react";
import { Accessibility, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface A11yPreferences {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  underlineLinks: boolean;
}

const STORAGE_KEY = "class-resources-a11y";

const DEFAULT_PREFS: A11yPreferences = {
  highContrast: false,
  largeText: false,
  reducedMotion: false,
  underlineLinks: false,
};

function loadPreferences(): A11yPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function applyPreferences(prefs: A11yPreferences) {
  const root = document.documentElement;
  if (prefs.highContrast) {
    root.setAttribute("data-a11y-contrast", "high");
  } else {
    root.removeAttribute("data-a11y-contrast");
  }

  if (prefs.largeText) {
    root.setAttribute("data-a11y-text", "large");
  } else {
    root.removeAttribute("data-a11y-text");
  }

  if (prefs.reducedMotion) {
    root.setAttribute("data-a11y-motion", "reduce");
  } else {
    root.removeAttribute("data-a11y-motion");
  }

  if (prefs.underlineLinks) {
    root.setAttribute("data-a11y-links", "underline");
  } else {
    root.removeAttribute("data-a11y-links");
  }
}

export function AccessibilityMenu() {
  const [prefs, setPrefs] = React.useState<A11yPreferences>(loadPreferences);

  React.useEffect(() => {
    applyPreferences(prefs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [prefs]);

  const hasActivePrefs =
    prefs.highContrast ||
    prefs.largeText ||
    prefs.reducedMotion ||
    prefs.underlineLinks;

  const toggle = (key: keyof A11yPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <DropdownMenu modal={false}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant={hasActivePrefs ? "default" : "outline"}
              size="icon"
              aria-label="Accessibility options"
              className="relative size-8"
            >
              <Accessibility className="size-4" />
              {hasActivePrefs && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary-foreground ring-1 ring-primary"
                />
              )}
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Accessibility options</TooltipContent>
      </Tooltip>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Accessibility Options</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuCheckboxItem
          checked={prefs.highContrast}
          onCheckedChange={() => toggle("highContrast")}
          onSelect={(e) => e.preventDefault()}
        >
          High contrast
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checked={prefs.largeText}
          onCheckedChange={() => toggle("largeText")}
          onSelect={(e) => e.preventDefault()}
        >
          Larger text
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checked={prefs.reducedMotion}
          onCheckedChange={() => toggle("reducedMotion")}
          onSelect={(e) => e.preventDefault()}
        >
          Reduce motion
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checked={prefs.underlineLinks}
          onCheckedChange={() => toggle("underlineLinks")}
          onSelect={(e) => e.preventDefault()}
        >
          Underline links
        </DropdownMenuCheckboxItem>

        {hasActivePrefs && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setPrefs(DEFAULT_PREFS)}>
              <RotateCcw className="size-3.5 text-muted-foreground" />
              <span>Reset defaults</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
