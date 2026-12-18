import fs from "fs";
import path from "path";

export interface ManifestConfig {
  base: string;
  siteUrl: string;
  githubRepoUrl: string;
  staticDirs: string[];
  staticFiles: string[];
  routeAliases: string[];
  bannedExtensions: string[];
  bannedFiles: string[];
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

function isBanned(name: string, manifest: ManifestConfig): boolean {
  const lower = name.toLowerCase();
  if (lower.startsWith(".")) return true;
  if (manifest.bannedFiles.some((b) => b.toLowerCase() === lower)) return true;
  const ext = path.extname(lower);
  return ext ? manifest.bannedExtensions.some((e) => e.toLowerCase() === ext) : false;
}

export function scanDirectory(
  folder: string,
  root: string,
  manifest?: ManifestConfig
): IndexedNode[] {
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
    if (manifest ? isBanned(entry.name, manifest) : entry.name.startsWith(".")) {
      continue;
    }
    const fullPath = path.join(folder, entry.name);
    const relative = toPosix(path.relative(root, fullPath));

    if (entry.isDirectory()) {
      result.push({
        type: "dir",
        name: entry.name,
        path: relative,
        children: scanDirectory(fullPath, root, manifest),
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
    dataDir && fs.mkdirSync(dataDir, { recursive: true });

    if (!fs.existsSync(semestersDir) || !fs.statSync(semestersDir).isDirectory()) {
      for (const sem of manifest.semesters) {
        const emptyData: Record<string, unknown> = {
          metadata: { lastUpdated: formattedDate },
        };
        for (const cat of manifest.categories) {
          emptyData[cat.id] = [];
        }
        const outFile = path.join(dataDir, `${sem.id}.json`);
        fs.writeFileSync(outFile, JSON.stringify(emptyData, null, 2), "utf-8");
        generated.push(toPosix(path.relative(root, outFile)));
      }
      continue;
    }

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
          root,
          manifest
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

export function emitSeoFiles(
  distDir: string,
  manifest: ManifestConfig,
  now: Date = new Date()
): void {
  fs.mkdirSync(distDir, { recursive: true });
  const lastmod = now.toISOString().slice(0, 10);
  const siteUrl = manifest.siteUrl.replace(/\/+$/, "");

  const pageRoutes = [
    { path: "/", changefreq: "weekly", priority: "1.0" },
    ...manifest.routeAliases
      .filter((r) => r !== "404.html")
      .map((r) => ({
        path: `/${r}`,
        changefreq: r === "changelog.html" ? "weekly" : "monthly",
        priority: r === "terms.html" ? "0.7" : "0.8",
      })),
  ];

  const urlsXml = pageRoutes
    .map(
      (r) =>
        `\t<url>\n\t\t<loc>${siteUrl}${r.path}</loc>\n\t\t<lastmod>${lastmod}</lastmod>\n\t\t<changefreq>${r.changefreq}</changefreq>\n\t\t<priority>${r.priority}</priority>\n\t</url>`
    )
    .join("\n");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

  fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemap, "utf-8");
  fs.writeFileSync(path.join(distDir, "robots.txt"), robots, "utf-8");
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
