# FM Diagram — Strategic Planning Tool

Interactive diagram and document planning tool for university strategic management, built with React + TypeScript + Tailwind CSS.

## Architecture

```
src/
├── types/          # TypeScript type definitions
├── hooks/          # Custom React hooks (useDiagram, useUndoRedo, useCanvasInteraction)
├── lib/            # Pure utility functions (colors, export, id generation, blocks)
├── data/           # Default diagram data
├── components/
│   ├── canvas/     # DiagramCanvas + CanvasNode + CanvasEdge + CanvasToolbar
│   ├── ai-panel/   # AI helper panel (Gemini integration)
│   ├── sidebar/    # Properties panel + NodeProperties + BlockEditor
│   └── workspace/  # Immersive node detail workspace (full-screen editor)
├── App.tsx         # Root layout compositor
└── main.tsx        # Entry point

server/
├── index.ts        # Express server setup
└── routes/
    ├── health.ts   # Health check endpoint
    └── gemini.ts   # Gemini AI integration
```

## Key Design Decisions

- **Custom hooks** for state management (`useDiagram`, `useUndoRedo`, `useCanvasInteraction`) — keeps components focused on rendering
- **Component decomposition** — canvas split into Node/Edge/Toolbar sub-components (~200 lines each vs original 1256-line monolith)
- **Pure utility functions** in `lib/` — testable, no React dependency
- **Barrel exports** via index.ts for clean imports
- **Server routes** separated into individual files for maintainability

## Setup

```bash
npm install
cp .env.example .env  # Add your GEMINI_API_KEY
npm run dev           # Starts dev server at http://localhost:3000
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Build frontend + bundle server |
| `npm start` | Run production build |
| `npm run lint` | TypeScript type checking |

## Features

- Canvas-based diagram editor with pan/zoom
- Drag-and-drop node positioning with snap-to-grid
- Node connection via drag handles
- Undo/redo with full state history
- Document blocks editor (Notion-style)
- AI-powered node suggestions (Gemini)
- JSON import/export
- Graph connectivity validation
- Immersive full-screen node workspace
