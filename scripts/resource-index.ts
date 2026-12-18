import fs from "fs";
import path from "path";

export interface ManifestConfig {
  base: string;
  githubRepoUrl: string;
  staticDirs: string[];
  staticFiles: string[];
  routeAliases: string[];
  programs: { id: string; label: string; fullName: string }[];
  semesters: { id: string; label: string; short: string }[];
  categories: { id: string; title: string }[];
}

export interface IndexedNode {
  type: "file" | "dir";
  name: string;
  path: string;
  url?: string;
  children?: IndexedNode[];
}

function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

export function scanDirectory(folder: string, root: string): IndexedNode[] {
  if (!fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) {
    return [];
  }

  const entries = fs.readdirSync(folder, { withFileTypes: true });
  entries.sort((a, b) => {
    const aIsDir = a.isDirectory();
    const bIsDir = b.isDirectory();
    if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });

  const result: IndexedNode[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(folder, entry.name);
    const relative = toPosix(path.relative(root, fullPath));

    if (entry.isDirectory()) {
      result.push({
        type: "dir",
        name: entry.name,
        path: relative,
        children: scanDirectory(fullPath, root),
      });
    } else if (entry.isFile()) {
      result.push({
        type: "file",
        name: entry.name,
        path: relative,
        url: relative,
      });
    }
  }
  return result;
}

export function generateResourceIndices(
  root: string,
  manifest: ManifestConfig,
  now: Date = new Date()
): string[] {
  const generated: string[] = [];
  const formattedDate = now.toLocaleDateString("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  });

  for (const program of manifest.programs) {
    const semestersDir = path.join(root, program.id, "semesters");
    const dataDir = path.join(root, program.id, "data");
    if (!fs.existsSync(semestersDir) || !fs.statSync(semestersDir).isDirectory()) {
      continue;
    }

    fs.mkdirSync(dataDir, { recursive: true });
    const activeNames = new Set<string>();

    for (const entry of fs.readdirSync(semestersDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      activeNames.add(entry.name);

      const semData: Record<string, unknown> = {
        metadata: { lastUpdated: formattedDate },
      };
      for (const cat of manifest.categories) {
        semData[cat.id] = scanDirectory(
          path.join(semestersDir, entry.name, cat.id),
          root
        );
      }

      const outFile = path.join(dataDir, `${entry.name}.json`);
      fs.writeFileSync(outFile, JSON.stringify(semData, null, 2), "utf-8");
      generated.push(toPosix(path.relative(root, outFile)));
    }

    for (const existing of fs.readdirSync(dataDir)) {
      if (existing.endsWith(".json")) {
        const stem = existing.slice(0, -5);
        if (!activeNames.has(stem)) {
          fs.unlinkSync(path.join(dataDir, existing));
        }
      }
    }
  }

  return generated;
}

export function copyRecursive(src: string, dest: string): void {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}
