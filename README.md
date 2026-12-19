<p align="center">
  <picture>
    <source srcset="assets/header.png" type="image/png">
    <img src="assets/banner.svg" alt="Class Resources BCA and BBA Academic Archive" width="100%" style="border-radius: 12px; max-width: 900px;" />
  </picture>
</p>

<h1 align="center">Class Resources</h1>

<p align="center">
  <strong>Open-access academic archive for BCA and BBA students.</strong>
  <br />
  University syllabi, module-wise lecture notes, lab assignments, and past question papers.
</p>

<p align="center">
  <a href="https://shadowamitendu.github.io/ClassResources/"><img src="https://img.shields.io/badge/Live_Site-GitHub_Pages-15803d?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Site" /></a>
  <a href="https://github.com/ShadowAmitendu/ClassResources/tree/submissions"><img src="https://img.shields.io/badge/Branch-Submissions-10b981?style=for-the-badge&logo=git&logoColor=white" alt="Submissions Branch" /></a>
  <a href="#mandatory-attribution-and-terms"><img src="https://img.shields.io/badge/Attribution-Must_Tag_Author-f59e0b?style=for-the-badge&logo=creative-commons&logoColor=white" alt="Attribution Required" /></a>
  <a href="https://amitendu.me"><img src="https://img.shields.io/badge/Author-Amitendu_Bikash_Dhusiya-6366f1?style=for-the-badge&logo=safari&logoColor=white" alt="Author" /></a>
</p>

---

## Overview

Class Resources organizes BCA and BBA study materials into one static web app hosted on GitHub Pages. Each semester is indexed by `generate.py` into JSON files and rendered in a searchable file tree with client-side ZIP downloads and an in-app preview modal.

Live site: [https://shadowamitendu.github.io/ClassResources/](https://shadowamitendu.github.io/ClassResources/)

## Features

- **File tree explorer**: Expandable folders with indent guide lines, right-click context menus, checkbox selection, and file sizes.
- **In-app file preview**: View PDFs, images, and text/code files directly in the browser with keyboard navigation (`Esc`, `Left`, `Right`).
- **Bulk ZIP downloads**: Package entire categories, folders, or checked files into a ZIP archive in the browser with JSZip.
- **Cross-semester search and bookmarks**: Search the active semester or across all semesters in a program, pin frequently used files, and jump to recently viewed files.
- **Keyboard shortcuts and accessibility**: Navigate semesters (`1-8`), toggle programs (`P`), focus search (`/` or `Ctrl+K`), expand all folders (`E`), and adjust text size, contrast, link underlines, and reduced motion.
- **Static hosting**: Built with React 19, TypeScript, Vite, Tailwind CSS v4, and shadcn/ui. No backend database or tracking cookies.

## Directory structure

```text
ClassResources/
├── bca/
│   ├── data/                     # Generated JSON index files (1st.json to 8th.json)
│   └── semesters/                # Raw BCA study files by semester and category
├── bba/
│   ├── data/                     # Generated JSON index files (1st.json to 8th.json)
│   └── semesters/                # Raw BBA study files by semester and category
├── public/                       # Static assets copied into dist/
├── scripts/                      # Index verification tests
├── src/
│   ├── components/               # Explorer, preview modal, menus, and shadcn/ui primitives
│   ├── hooks/                    # Bookmarks and keyboard shortcut hooks
│   ├── lib/                      # Resource loaders, ZIP packager, tree projector, motion tokens
│   └── pages/                    # Home, About, Changelog, and Terms pages
├── generate.py                   # Generates bca/data/*.json and bba/data/*.json
└── package.json                  # Scripts and dependencies
```

## Local development

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/ShadowAmitendu/ClassResources.git
   cd ClassResources
   npm install
   ```

2. Add or update study files under `bca/semesters/<sem>/<category>/` or `bba/semesters/<sem>/<category>/`.

3. Regenerate the JSON indexes and run tests:
   ```bash
   python generate.py
   node --experimental-strip-types --test scripts/resource-index.test.ts
   ```

4. Start the Vite dev server or build for production:
   ```bash
   npm run dev
   npm run build
   ```

## Submissions and contributions

Students can contribute lecture notes, lab assignments, syllabus updates, and past question papers.

1. **Via GitHub Pull Request**:
   - Switch to the [`submissions`](https://github.com/ShadowAmitendu/ClassResources/tree/submissions) branch (`git checkout submissions`).
   - Place files in `bca/semesters/<sem>/<category>/<subject>/` or `bba/semesters/<sem>/<category>/<subject>/`.
   - Run `python generate.py` to update the JSON index, then open a pull request.

2. **Without Git**:
   - Use the [GitHub Issue Submission Form](https://github.com/ShadowAmitendu/ClassResources/issues/new?template=resource-submission.yml).

## Mandatory attribution and terms

All materials in this repository are for non-commercial, educational use.

> [!IMPORTANT]
> If you mirror, fork, redistribute, or publicly share this repository or its files on any website, college portal, Telegram group, or social platform:
> - **Credit the creator**: Amitendu Bikash Dhusiya
> - **Link the repository**: `https://github.com/ShadowAmitendu/ClassResources`
> - **Link the author site**: [https://amitendu.me](https://amitendu.me)
>
> Removing attribution or selling curated notes is prohibited under the [Terms & Conditions](https://shadowamitendu.github.io/ClassResources/terms).

## Author

Maintained by **Amitendu Bikash Dhusiya**.

- Website: [https://amitendu.me](https://amitendu.me)
- GitHub: [@ShadowAmitendu](https://github.com/ShadowAmitendu)
- LinkedIn: [Amitendu Bikash Dhusiya](https://linkedin.com/in/amitendu)

---

<p align="center">
  <sub>Class Resources 2026. Hosted on GitHub Pages.</sub>
</p>
