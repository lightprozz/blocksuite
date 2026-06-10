# BlockSuite Integration Guide

> A comprehensive guide for integrating BlockSuite editors into your application stack, with a focus on React.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Package Map](#package-map)
3. [Installation](#installation)
4. [Quick Start (React)](#quick-start-react)
5. [Core Concepts](#core-concepts)
6. [Document Model & Block Tree](#document-model--block-tree)
7. [Data Synchronization](#data-synchronization)
8. [Extending with Custom Blocks](#extending-with-custom-blocks)
9. [Editor Modes](#editor-modes)
10. [Toolbar, Widgets & Fragments](#toolbar-widgets--fragments)
11. [Theming](#theming)
12. [TypeScript Support](#typescript-support)
13. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

BlockSuite is split into two layers:

```
┌─────────────────────────────────────────────────────────────┐
│                     Your Application (React)                  │
├─────────────────────────────────────────────────────────────┤
│             @blocksuite/affine  (meta-package)               │
│  ┌───────────────┐ ┌──────────────┐ ┌────────────────────┐  │
│  │  blocks/*     │ │  widgets/*   │ │  fragments/*       │  │
│  │  (paragraph,  │ │  (slash-menu │ │  (outline panel,   │  │
│  │   image, etc) │ │   toolbar,..)│ │   doc-title, ..)   │  │
│  └───────────────┘ └──────────────┘ └────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│              Framework (headless, vanilla)                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ │
│  │ @blocksuite/ │ │ @blocksuite/ │ │ @blocksuite/sync    │ │
│  │    store     │ │     std      │ │ (doc/blob/awareness │ │
│  │ (CRDT/Yjs,  │ │ (selection,  │ │  providers)         │ │
│  │  doc model)  │ │  clipboard,  │ │                     │ │
│  │              │ │  commands)   │ │                     │ │
│  └──────────────┘ └──────────────┘ └──────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                  Yjs (CRDT engine)                            │
└─────────────────────────────────────────────────────────────┘
```

**Key design principles:**
- All UI components are **native Web Components** (Lit-based), making them framework-agnostic.
- The data layer (`@blocksuite/store`) is built on **Yjs** CRDT, giving you real-time collaboration and undo/redo for free.
- You compose editors by selecting which block specs (schemas + views) to include.

---

## Package Map

### Framework Packages (headless)

| Package | NPM | Purpose |
|---------|-----|---------|
| `@blocksuite/store` | [![npm](https://img.shields.io/npm/v/@blocksuite/store)](https://www.npmjs.com/package/@blocksuite/store) | Document model, block tree CRUD, CRDT state, undo/redo |
| `@blocksuite/std` | [![npm](https://img.shields.io/npm/v/@blocksuite/std)](https://www.npmjs.com/package/@blocksuite/std) | Selection, clipboard, commands, events, specs, views |
| `@blocksuite/sync` | [![npm](https://img.shields.io/npm/v/@blocksuite/sync)](https://www.npmjs.com/package/@blocksuite/sync) | Pluggable sync providers (IndexedDB, BroadcastChannel, etc.) |
| `@blocksuite/global` | [![npm](https://img.shields.io/npm/v/@blocksuite/global)](https://www.npmjs.com/package/@blocksuite/global) | Shared types, DI, disposables, environment utilities |

### Component Packages (UI)

| Package | NPM | Purpose |
|---------|-----|---------|
| `@blocksuite/affine` | [![npm](https://img.shields.io/npm/v/@blocksuite/affine)](https://www.npmjs.com/package/@blocksuite/affine) | **Meta-package**: re-exports all blocks, widgets, fragments, and framework packages |
| `@blocksuite/affine-model` | — | Block model definitions (schemas for all AFFiNE blocks) |
| `@blocksuite/affine-components` | — | Shared UI components (toolbar, color-picker, context-menu, etc.) |
| `@blocksuite/affine-rich-text` | — | Rich text editing (inline editor, marks, keyboard shortcuts) |
| `@blocksuite/data-view` | — | Database/table/kanban views |

### Convenience (deprecated/legacy names in docs)

| Old Name | New Equivalent |
|----------|----------------|
| `@blocksuite/presets` | Use `@blocksuite/affine` or build your own editor container |
| `@blocksuite/blocks` | Individual block packages under `@blocksuite/affine/blocks/*` |
| `@blocksuite/inline` | Now part of `@blocksuite/std/inline` |
| `@blocksuite/block-std` | Now `@blocksuite/std` |

---

## Installation

```bash
# Using the meta-package (recommended for quick start)
npm install @blocksuite/affine@canary

# Or install specific packages for fine-grained control
npm install @blocksuite/store@canary @blocksuite/std@canary @blocksuite/sync@canary
```

> **Note:** The `canary` tag tracks the `main` branch and is used in production by AFFiNE. Use `latest` for stable releases.

### Peer Dependencies

BlockSuite relies on:
- `yjs` (^13.6) — CRDT engine
- `lit` (^3.2) — Web component rendering (only needed if you use the built-in block views)

---

## Quick Start (React)

BlockSuite editors are Web Components. In React, you mount them via a `ref` callback:

```tsx
// src/components/BlockSuiteEditor.tsx
import { useEffect, useRef } from 'react';
import { Schema, Workspace } from '@blocksuite/affine/store';
import { AffineSchemas } from '@blocksuite/affine/schemas';
import { effects } from '@blocksuite/affine/effects';

// ⚠️ Call effects() once at app startup to register all web component definitions
effects();

/**
 * Minimal React wrapper for the BlockSuite page editor.
 */
export function BlockSuiteEditor() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Create schema and register built-in block definitions
    const schema = new Schema();
    schema.register(AffineSchemas);

    // 2. Create a workspace (collection of documents)
    const workspace = new Workspace({ schema });
    workspace.meta.initialize();

    // 3. Create a document and initialize the block tree
    const store = workspace.createDoc('doc-1');
    store.load(() => {
      const rootId = store.addBlock('affine:page', {});
      store.addBlock('affine:surface', {}, rootId);
      const noteId = store.addBlock('affine:note', {}, rootId);
      store.addBlock('affine:paragraph', {}, noteId);
    });

    // 4. Create the editor web component and mount it
    const editor = document.createElement('affine-editor-container');
    editor.doc = store;
    editor.style.width = '100%';
    editor.style.height = '100%';
    containerRef.current.appendChild(editor);

    return () => {
      containerRef.current?.removeChild(editor);
    };
  }, []);

  return <div ref={containerRef} style={{ width: '100%', height: '100vh' }} />;
}
```

### Using `@lit/react` Wrappers (recommended for production)

For better React interop (events, props), wrap the web component:

```tsx
import { createComponent } from '@lit/react';
import React from 'react';

// Import the editor element class after calling effects()
// The element is registered as 'affine-editor-container'

const AffineEditor = createComponent({
  tagName: 'affine-editor-container',
  elementClass: HTMLElement, // or import the actual class
  react: React,
});

// Usage:
// <AffineEditor doc={store} />
```

### Next.js (SSR)

Since BlockSuite uses Web Components and Yjs, it must only run on the client:

```tsx
import dynamic from 'next/dynamic';

const Editor = dynamic(() => import('./BlockSuiteEditor'), { ssr: false });

export default function Page() {
  return <Editor />;
}
```

---

## Core Concepts

### Workspace (DocCollection)

A `Workspace` manages multiple documents and coordinates cross-doc operations:

```ts
import { Schema, Workspace } from '@blocksuite/affine/store';
import { AffineSchemas } from '@blocksuite/affine/schemas';

const schema = new Schema().register(AffineSchemas);
const workspace = new Workspace({ schema });
workspace.meta.initialize();

// Create documents
const doc1 = workspace.createDoc('page-1');
const doc2 = workspace.createDoc('page-2');
```

### Store (Doc)

A `Store` is a single document containing a block tree:

```ts
const store = workspace.createDoc('my-doc');

// Load the doc (required before block operations)
store.load(() => {
  const rootId = store.addBlock('affine:page', {});
  // ...
});

// Access blocks
const root = store.root;
const block = store.getBlockById('block-id');

// Undo/Redo
store.undo();
store.redo();
```

### Block Tree Structure

The default AFFiNE block tree hierarchy:

```
affine:page (root)
├── affine:surface (canvas layer for edgeless mode)
└── affine:note (content container)
    ├── affine:paragraph
    ├── affine:list
    ├── affine:code
    ├── affine:image
    ├── affine:database
    └── ... (other content blocks)
```

### BlockStdScope

The `BlockStdScope` is the runtime that connects a store to its UI (block specs):

```ts
import { BlockStdScope } from '@blocksuite/affine/std';

const std = new BlockStdScope({
  store: myDoc,
  extensions: [...myBlockSpecs],
});

// Access services
std.selection;  // Selection state
std.command;    // Command system
std.clipboard;  // Clipboard operations
std.event;      // Event system
```

---

## Document Model & Block Tree

### CRUD Operations

```ts
// Add a block
const blockId = store.addBlock('affine:paragraph', {
  type: 'text',           // 'text' | 'h1' | 'h2' | ... | 'quote'
  text: new Text('Hello'),
}, parentId);

// Update
store.updateBlock(blockModel, { type: 'h1' });

// Delete
store.deleteBlock(blockModel);

// Query
const paragraphs = store.getBlocksByFlavour('affine:paragraph');
const block = store.getBlockById(blockId);
```

### Rich Text

```ts
import { Text } from '@blocksuite/affine/store';

// Create a Text instance (backed by Y.Text)
const text = new Text('Initial content');

// Insert text
text.insert('appended', text.length);

// Apply formatting (delta-based)
text.format(0, 5, { bold: true });

// Use in block props
store.addBlock('affine:paragraph', { text }, noteId);
```

### Undo / Redo

```ts
store.captureSync(); // Force a history checkpoint
store.undo();
store.redo();
```

---

## Data Synchronization

BlockSuite supports multiple sync strategies simultaneously:

### IndexedDB Persistence

```ts
import { IndexedDBBlobSource } from '@blocksuite/affine/sync';
import { IndexeddbPersistence } from 'y-indexeddb';

// Option A: Use y-indexeddb provider directly on the Yjs doc
const provider = new IndexeddbPersistence('my-doc', store.spaceDoc);
provider.on('synced', () => store.load());
```

### Real-Time Collaboration (WebSocket)

```ts
import { WebsocketProvider } from 'y-websocket';

const wsProvider = new WebsocketProvider(
  'wss://your-server.com',
  'room-name',
  store.spaceDoc
);
```

### BroadcastChannel (same-origin tabs)

```ts
import {
  BroadcastChannelDocSource,
  BroadcastChannelAwarenessSource,
} from '@blocksuite/affine/sync';

const workspace = new Workspace({
  schema,
  docSources: {
    main: new BroadcastChannelDocSource('my-room'),
  },
  awarenessSources: [
    new BroadcastChannelAwarenessSource('my-room'),
  ],
});
```

### Snapshot Import/Export (JSON)

```ts
import { Transformer } from '@blocksuite/affine/store';

const transformer = new Transformer({ schema, blobCRUD, docCRUD });

// Export to JSON snapshot
const snapshot = await transformer.docToSnapshot(store);

// Import from snapshot
const newStore = await transformer.snapshotToDoc(snapshot);
```

### Markdown / HTML Adapters

```ts
import {
  MarkdownAdapter,
  HtmlAdapter,
} from '@blocksuite/affine/shared/adapters';

// Convert doc → Markdown
const md = await markdownAdapter.fromDoc(store);

// Convert Markdown → doc blocks
await markdownAdapter.toDoc(markdownString, store);
```

---

## Extending with Custom Blocks

### 1. Define a Block Schema

```ts
import { defineBlockSchema } from '@blocksuite/affine/store';

export const CounterBlockSchema = defineBlockSchema({
  flavour: 'my-app:counter',
  props: () => ({
    count: 0,
  }),
  metadata: {
    version: 1,
    role: 'content',
    parent: ['affine:note'],
  },
});
```

### 2. Register the Schema

```ts
const schema = new Schema();
schema.register(AffineSchemas);
schema.register([CounterBlockSchema]);
```

### 3. Create a Block View (Lit Web Component)

```ts
import { BlockComponent } from '@blocksuite/affine/std';
import { html } from 'lit';

export class CounterBlockView extends BlockComponent {
  override render() {
    return html`
      <div>
        <span>Count: ${this.model.count}</span>
        <button @click=${() => {
          this.doc.updateBlock(this.model, {
            count: this.model.count + 1,
          });
        }}>+1</button>
      </div>
    `;
  }
}
customElements.define('my-counter-block', CounterBlockView);
```

### 4. Register as a Block Spec (Extension)

```ts
import { BlockViewExtension } from '@blocksuite/affine/std';
import { literal } from 'lit/static-html.js';

const CounterBlockSpec = BlockViewExtension(
  'my-app:counter',
  literal`my-counter-block`
);
```

### 5. Add to Editor Extensions

```ts
editor.pageSpecs = [...defaultPageSpecs, CounterBlockSpec];
```

---

## Editor Modes

BlockSuite ships with two editor modes that share the same document:

| Mode | Use Case | Tag |
|------|----------|-----|
| **Page** | Document editing (like Notion) | `<page-editor>` or mode='page' |
| **Edgeless** | Infinite canvas / whiteboard (like Figma) | `<edgeless-editor>` or mode='edgeless' |

Switch modes programmatically:

```ts
// Using the editor container
editor.mode = 'edgeless'; // or 'page'

// Or switch via the editor's switchEditor method
editor.switchEditor('edgeless');
```

Both modes operate on the **same document** — content created in page mode is visible in edgeless mode and vice versa.

---

## Toolbar, Widgets & Fragments

### Widgets

Widgets are UI overlays bound to specific blocks (e.g., slash menu, drag handle):

| Widget | Description |
|--------|-------------|
| `slash-menu` | `/`-triggered command palette |
| `toolbar` | Floating format toolbar |
| `drag-handle` | Block drag reordering |
| `linked-doc` | `@`-mention and doc linking |
| `keyboard-toolbar` | Mobile keyboard toolbar |

Widgets are included by default in the prebuilt specs. To customize:

```ts
import { SlashMenuWidget } from '@blocksuite/affine/widgets/slash-menu';
// Add custom slash menu items...
```

### Fragments

Fragments are standalone UI panels that operate on the document:

| Fragment | Description |
|----------|-------------|
| `doc-title` | Editable document title |
| `outline` | Document outline / TOC sidebar |
| `frame-panel` | Frame navigation panel (edgeless) |

```ts
// Append the outline fragment to your sidebar
const outline = document.createElement('affine-outline-panel');
outline.editor = editor;
document.querySelector('#sidebar').appendChild(outline);
```

---

## Theming

BlockSuite uses CSS custom properties for theming:

```css
/* Override in your global styles */
:root {
  --affine-font-family: 'Inter', sans-serif;
  --affine-background-primary-color: #ffffff;
  --affine-text-primary-color: #1e1e1e;
  --affine-primary-color: #1e96eb;
  /* ... see @toeverything/theme for full list */
}
```

The editor supports light/dark themes via the `data-theme` attribute:

```ts
// Set theme programmatically
editor.setAttribute('data-theme', 'dark'); // or 'light'
```

---

## TypeScript Support

All packages are written in TypeScript and export full type definitions.

Key types to know:

```ts
import type {
  Store,           // Single document (doc)
  Workspace,       // Collection of docs
  BlockModel,      // Base class for block models
  ExtensionType,   // Block spec / extension definition
} from '@blocksuite/affine/store';

import type {
  BlockStdScope,   // Editor runtime scope
  BlockComponent,  // Base class for block views
} from '@blocksuite/affine/std';
```

---

## Troubleshooting

### "Cannot find module" or "is not defined"

Make sure to call `effects()` once at app startup. This registers all web component custom elements:

```ts
import { effects } from '@blocksuite/affine/effects';
effects(); // Must be called before using any editor components
```

### Multiple instances of `@blocksuite/store`

If you see the error _"@blocksuite/store was already imported"_, check for duplicate Yjs/store instances in your bundle. Use your bundler's deduplication (e.g., Webpack `resolve.alias`, Vite `resolve.dedupe`):

```ts
// vite.config.ts
export default {
  resolve: {
    dedupe: ['yjs', '@blocksuite/store'],
  },
};
```

### SSR / "document is not defined"

BlockSuite requires the DOM. Use dynamic imports or conditional rendering:

```tsx
// Next.js
const Editor = dynamic(() => import('./Editor'), { ssr: false });
```

### Editor not rendering blocks

Ensure the document has the correct block tree structure:
1. Root block (`affine:page`) at the top
2. A surface block (`affine:surface`) as child of root
3. A note block (`affine:note`) as child of root
4. Content blocks as children of the note

---

## Further Resources

- [Official Documentation](https://blocksuite.io)
- [API Reference](https://blocksuite.io/api/)
- [React Example (StackBlitz)](https://stackblitz.com/github/toeverything/blocksuite-examples/tree/master/react-basic)
- [Next.js Example](https://github.com/toeverything/blocksuite-examples/tree/master/react-basic-next)
- [AFFiNE (production usage)](https://github.com/toeverything/AFFiNE)
- [Playground (Canary)](https://try-blocksuite.vercel.app/starter/?init)
- [Discord Community](https://discord.gg/9vwSWmYYcZ)
