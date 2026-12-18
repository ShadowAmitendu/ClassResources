import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const STATIC_DIRS = ["bca", "bba", "assets", "favicon_io"];
const STATIC_FILES = ["robots.txt", "sitemap.xml", "favicon.svg"];

function copyRecursive(src: string, dest: string) {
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

function classResourcesStaticPlugin(): Plugin {
  const root = process.cwd();
  return {
    name: "class-resources-static",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || "").split("?")[0];
        const cleanPath = urlPath.replace(/^\/ClassResources/, "");
        const matched =
          STATIC_DIRS.some((d) => cleanPath.startsWith(`/${d}/`)) ||
          STATIC_FILES.some((f) => cleanPath === `/${f}`);
        if (matched) {
          const filePath = path.join(root, decodeURIComponent(cleanPath));
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            const ext = path.extname(filePath).toLowerCase();
            const mimeTypes: Record<string, string> = {
              ".json": "application/json",
              ".pdf": "application/pdf",
              ".png": "image/png",
              ".jpg": "image/jpeg",
              ".svg": "image/svg+xml",
              ".ico": "image/x-icon",
              ".webmanifest": "application/manifest+json",
              ".xml": "application/xml",
              ".txt": "text/plain",
              ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
              ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            };
            res.setHeader("Content-Type", mimeTypes[ext] || "application/octet-stream");
            fs.createReadStream(filePath).pipe(res);
            return;
          }
        }
        next();
      });
    },
    closeBundle() {
      const dist = path.join(root, "dist");
      for (const dir of STATIC_DIRS) {
        copyRecursive(path.join(root, dir), path.join(dist, dir));
      }
      for (const file of STATIC_FILES) {
        const src = path.join(root, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(dist, file));
        }
      }
      // GitHub Pages SPA fallback + legacy .html routes
      const indexHtml = path.join(dist, "index.html");
      if (fs.existsSync(indexHtml)) {
        for (const alias of ["404.html", "about.html", "changelog.html", "terms.html"]) {
          fs.copyFileSync(indexHtml, path.join(dist, alias));
        }
      }
    },
  };
}

export default defineConfig({
  base: "/ClassResources/",
  plugins: [react(), tailwindcss(), classResourcesStaticPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
