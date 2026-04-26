# Ownership Sphere

An interactive 3D visualization of corporate ownership hierarchies, built with React and Three.js. Nodes representing companies are distributed across a rotating sphere; selecting any node reveals its ownership chain — subsidiaries in red, parent entities in gold — up to a configurable depth.

---

## Features

- **3D sphere layout** — companies are distributed evenly using a Fibonacci / golden-angle algorithm, ensuring no clustering
- **Bidirectional BFS** — selecting a node traces both its ownership chain downward (what it owns) and upward (who owns it), up to depth 1–4
- **Direction-aware edges** — outgoing arcs (owns) are drawn in Generali Red; incoming arcs (owned by) in Generali Gold; percentage labels sit on each arc midpoint
- **Inertia rotation** — drag to spin, scroll to tilt; the sphere keeps moving with damping and auto-rotates slowly when idle
- **CSV upload** — load any ownership dataset from a local file; the expected format is three columns: `master`, `slave`, `percentage`
- **Generali brand palette** — deep red `#C8102E`, dark red `#8B0020`, gold `#C9A227`, with a custom GLSL shader on the sphere surface for a realistic gradient and Fresnel rim
- **Info panel** — shows direct parents and children of the selected company with their ownership percentages
- **Sphere opacity control** — a slider lets you fade the sphere surface in or out without affecting nodes or edges

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React 19 + Vite 8 |
| 3D rendering | Three.js 0.184 via @react-three/fiber v9 |
| 3D helpers | @react-three/drei (Html labels) |
| CSV parsing | PapaParse 5 |
| Styling | Plain CSS + inline styles |

---

## Project Structure

```
src/
├── components/
│   ├── Scene.jsx         # Canvas, lights, camera
│   ├── Sphere.jsx        # Rotating group + custom GLSL sphere surface
│   ├── Node.jsx          # Individual company sphere + animated label
│   ├── Edge.jsx          # Curved arc between two nodes + percentage label
│   ├── Toolbar.jsx       # Top bar: depth slider, opacity slider, file upload
│   └── InfoPanel.jsx     # Selected-node detail panel (top-right)
├── hooks/
│   ├── useGraphData.js        # Load CSV → build graph
│   ├── useSphereLayout.js     # Map nodes to 3D positions on sphere
│   ├── useHierarchy.js        # Run BFS, return visible nodes/edges
│   └── useInertiaRotation.js  # Drag + scroll rotation with damping
├── utils/
│   ├── csvParser.js      # PapaParse wrapper, normalises headers
│   └── graphUtils.js     # Graph builder + bidirectional BFS
├── App.jsx               # Root state: selectedId, depth, sphereOpacity
└── index.css             # Global reset + scrollbar styling
```

---

## CSV Format

The application expects a CSV with (at minimum) three columns:

```csv
master,slave,percentage
Generali Group,Assicurazioni Generali,100
Assicurazioni Generali,Generali Italia,100
Assicurazioni Generali,Generali Deutschland,100
```

Column names are case-insensitive and trimmed. If `percentage` is missing or non-numeric it is displayed as `—`. Duplicate edges on the same `(master, slave)` pair are silently deduplicated.

A sample dataset covering the Generali Group structure is included at `public/data.csv` and loaded automatically on startup.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

```bash
# Build for production
npm run build
```

---

## Interaction Guide

| Action | Result |
|---|---|
| Click a node | Select it; BFS reveals its hierarchy |
| Click the same node again | Deselect; all nodes shown |
| Drag on the sphere | Rotate freely with inertia |
| Scroll on the sphere | Tilt on the horizontal axis |
| Depth slider (1–4) | Controls how many levels up/down are revealed |
| Sphere opacity slider | Fades the sphere surface (0 = invisible, 0.35 = visible) |
| Upload button | Load a custom CSV ownership file |
| ✕ in info panel | Clear selection |

---

## Color Coding

| Color | Meaning |
|---|---|
| Light Gold `#F0D060` | Selected node |
| Red `#C8102E` | Direct child (depth 1) |
| Crimson `#E03050` | Child at depth 2 |
| Rose `#A04050` | Child at depth 3 |
| Gold `#C9A227` | Direct parent (depth 1) |
| Dark Gold `#A07E1A` | Parent at depth 2 |
| Bronze `#7A6014` | Parent at depth 3 |
| Dark Grey `#4A4850` | Unrelated / dimmed node |
| **Red arc** | Edge flowing from selected node (it owns the target) |
| **Gold arc** | Edge flowing toward selected node (source owns it) |

---

## License

Internal tool — Generali Group. Not for public distribution.
