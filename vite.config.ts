import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import type { Plugin } from "vite"
import tailwindcss from "@tailwindcss/vite"

const rootDir = path.dirname(fileURLToPath(import.meta.url))

function githubPagesDocsPlugin(): Plugin {
  return {
    name: "github-pages-docs-finalize",
    apply: "build",
    closeBundle(error) {
      if (error) return
      const docsDir = path.resolve(rootDir, "docs")
      const indexHtml = path.join(docsDir, "index.html")
      const fallbackHtml = path.join(docsDir, "404.html")
      const nojekyll = path.join(docsDir, ".nojekyll")
      if (fs.existsSync(indexHtml)) {
        fs.copyFileSync(indexHtml, fallbackHtml)
        fs.writeFileSync(nojekyll, "")
      }
    },
  }
}

export default defineConfig({
  // Relative base works for any GitHub Pages repository name (https://<user>.github.io/<repo>/).
  // If you want an explicit repo subpath instead, replace "./" with "/your-repo-name/".
  base: "./",
  plugins: [react(), tailwindcss(), githubPagesDocsPlugin()],
  build: {
    outDir: "docs",
    emptyOutDir: true,
  },
})