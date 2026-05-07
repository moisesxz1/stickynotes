# Sticky Notes

A small **desktop-style** sticky note board for the browser. It is built with **React** and **TypeScript**, using **custom markup and CSS only** (no UI component libraries), so the focus stays on how the interactions are implemented.

---

## What you can do

- **Create a note** — Click **+ New note** to open a dialog and set **position (X, Y)** and **size (width, height)**. Values are measured from the **top-left of the grid area** (the canvas below the header). You can still move and resize notes afterward.
- **Move a note** — Drag the **header** (the strip with color dots).
- **Resize a note** — Drag the **handles** on the edges and corners.
- **Delete a note** — Drag it over the **Trash** zone and release; deletion uses overlap between the note and the trash area.
- **Extras** — Edit text, pick colors, notes **come to the front** when you click or focus them, data is saved to **`localStorage`**, and a **debounced mock REST layer** simulates async saves to another storage key (see the status hint in the toolbar).

The layout is aimed at **at least 1024×768** pixels, matching a typical desktop assessment brief.

---

## Prerequisites

- **Node.js** (LTS recommended) and **npm** — [nodejs.org](https://nodejs.org/)

---

## Getting started

### 1. Install dependencies

From the project folder:

```bash
npm install
```

### 2. Run the app locally

```bash
npm run dev
```

The terminal will show a local URL (often **http://localhost:5173**). Open it in **Chrome**, **Firefox**, or **Edge**.

### 3. Build for production (optional)

```bash
npm run build
npm run preview
```

- **`build`** — Type-checks and outputs an optimized bundle under `dist/`.
- **`preview`** — Serves that bundle so you can sanity-check the production build on your machine.

---

## Running the unit tests

Tests use **Vitest** and **React Testing Library**. They cover core rules such as **specified create**, **resize math**, **trash overlap**, **persistence**, **layering**, the **create dialog**, sticky **text/color** behavior, and the **async mock API**.

### Run all tests once (good for CI or before a commit)

```bash
npm run test:run
```

You should see a short summary with all test files and passing tests.

### Run tests in watch mode (while you code)

```bash
npm test
```

Vitest will re-run relevant tests when you save files. Press **`q`** to quit when you are done.

### If something fails

- Run **`npm install`** again in case dependencies are out of date.
- Run **`npm run test:run`** and read the failure output; each test file name points to an area of the app (for example `src/utils/resize.test.ts` for resize behavior).

---

## Tech stack

| Piece        | Role                          |
| ------------ | ----------------------------- |
| Vite         | Dev server and production build |
| React 19     | UI                            |
| TypeScript   | Types throughout              |
| Vitest       | Unit tests                    |
