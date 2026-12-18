import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import manifest from "./resources.manifest.json" with { type: "json" };
import {
  copyRecursive,
  generateResourceIndices,
  type ManifestConfig,
} from "./scripts/resource-index";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configManifest = manifest as ManifestConfig;

function classResourcesBuildPlugin(): Plugin {
  const root = process.cwd();
  const basePrefix = configManifest.base.replace(/\/+$/, "");

  return {
    name: "class-resources-build",
    buildStart() {
      generateResourceIndices(root, configManifest);
    },
    configureServer(server) {
      generateResourceIndices(root, configManifest);
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || "").split("?")[0];
        const cleanPath =
          basePrefix && urlPath.startsWith(basePrefix)
            ? urlPath.slice(basePrefix.length)
            : urlPath;

        const matched =
          configManifest.staticDirs.some((d) => cleanPath.startsWith(`/${d}/`)) ||
          configManifest.staticFiles.some((f) => cleanPath === `/${f}`);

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
              ".pptx":
                "application/vnd.openxmlformats-officedocument.presentationml.presentation",
              ".docx":
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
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
      for (const dir of configManifest.staticDirs) {
        copyRecursive(path.join(root, dir), path.join(dist, dir));
      }
      for (const file of configManifest.staticFiles) {
        const src = path.join(root, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(dist, file));
        }
      }
      const indexHtml = path.join(dist, "index.html");
      if (fs.existsSync(indexHtml)) {
        for (const alias of configManifest.routeAliases) {
          fs.copyFileSync(indexHtml, path.join(dist, alias));
        }
      }
    },
  };
}

export default defineConfig({
  base: configManifest.base,
  plugins: [react(), tailwindcss(), classResourcesBuildPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
