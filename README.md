# LUMORA

**Create Anything. Imagine Everything.**

LUMORA is an extension of the existing AI Model Studio workspace into a premium creative platform. This repository currently delivers a working web foundation, the existing AI workspace, and a real layered Design Studio. It does not claim that every product area in the long-term LUMORA roadmap is finished.

## Run locally

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

The Express server starts on `http://localhost:3000` and binds to `127.0.0.1` by default for local development. Set `PORT` to use another port.

```bash
npm run build
npm test
npm run lint
```

`npm run dev` runs the Express server with Vite middleware in development. `npm run build` creates the production client and runs TypeScript checking. The production server serves `dist/` when `NODE_ENV=production`.

## Current product surface

### Design Studio

The Design Studio is the default workspace. It provides:

- A versioned, editable JSON document model.
- Multiple pages/artboards with page naming, dimensions, and backgrounds.
- Editable text, shape, and image layers.
- Dragging, keyboard nudging, selection, duplication, deletion, locking, hiding, and layer ordering.
- Text typography, alignment, direction, color, spacing, rotation, opacity, and dimensions.
- Shape fill, stroke, corner radius, ellipse, triangle, rectangle, and line options.
- Image upload with embedded data URLs and cover/contain fitting.
- Command-style undo/redo history with a bounded history stack.
- Browser-local autosave and JSON backup/import.
- Standalone SVG export for the current page.
- Editable social, Arabic RTL, presentation, and blank templates.
- An **AI brief** panel that requests a constrained design plan and opens the resulting editable layers in the canvas.

The AI design endpoint is `POST /api/design/generate`. It accepts a prompt of up to 4,000 characters, applies a five-request-per-minute route limit, and requires `GEMINI_API_KEY` on the server. The model returns a bounded design plan; the server validates it and deterministically renders pages and layers. Arbitrary model-provided document JSON and image URLs are not trusted.

The parser, renderer, validation, missing-key response, and empty-prompt response are tested locally. A live upstream AI call has **not** been verified in this environment because no Gemini credential was used. Do not treat the endpoint as a verified live integration until it is tested with an authorized key.

Useful shortcuts when the canvas has focus:

- `Ctrl/Cmd+Z`: undo
- `Ctrl/Cmd+Shift+Z` or `Ctrl/Cmd+Y`: redo
- `Ctrl/Cmd+D`: duplicate the selected layer
- `Delete` or `Backspace`: delete the selected unlocked layer
- Arrow keys: nudge the selected layer; hold `Shift` for larger steps
- `Escape`: clear selection

The current document is stored under `lumora_design_document_v1` in browser local storage. Existing workspace storage keys are preserved for compatibility.

### Existing AI workspace

The previous workspace remains available from the sidebar:

- Conversations, prompts, agents, model catalog, and benchmark tools.
- Image, video, and audio studio routes.
- Knowledge and memory imports.
- Code sandbox and GitHub browsing.
- API hub, workflows, ecosystem, usage, billing, and settings.

External AI calls still depend on server-side credentials. The UI reports missing configuration instead of inventing successful responses.

## Architecture

- React 19 and TypeScript.
- Vite and Tailwind CSS 4.
- Express server in `server.ts`.
- Pure document and workspace logic in `src/lib/`.
- Feature views in `src/components/`.
- Node test runner through `tsx`.

The design model is in `src/lib/design.ts`. The editor is in `src/components/DesignStudioView.tsx`. Keeping the model pure makes editing operations and serialization testable without a browser.

## Document format

Design documents use `version: 1`. A document contains pages; each page contains an ordered element array. Element order is render order, from bottom to top.

Export JSON to preserve the complete editable document. Export SVG to produce a standalone rendering of one page. SVG export does not claim to preserve every future editor feature, and PNG, PDF, PPTX, MP4, and native project formats are not currently implemented by Design Studio.

Imported image sources are restricted to HTTPS URLs and safe embedded raster image data URLs. XML text is escaped during SVG export.

## Security

- API credentials remain in server environment variables.
- `.env` files are ignored by git; `.env.example` contains placeholders only.
- Existing SSRF, header redaction, secret stripping, and external URL validation utilities remain in use.
- Design JSON import validates the document shape and rejects unsupported versions and unsafe image sources.
- Design Studio storage is local to the browser; it is not a multi-user cloud authentication or sharing system.

## Verification

The test suite covers security guards, providers, API hub import/export, knowledge, workflows, usage, localization, conversations, markdown, the design document model, design operations, validation, and SVG export.

```bash
npm test
npm run lint
npm run build
```

## Roadmap and known limits

The following are not complete in this delivery and must not be inferred from the presence of a screen or roadmap item:

- User accounts, organizations, cloud database storage, and real-time collaboration.
- Native Windows, macOS, Linux, Android, and iOS applications.
- Full payment, subscription, marketplace, support, and administration systems.
- Complete cross-provider AI routing and live-provider verification for text-to-design generation.
- Professional non-destructive image editing, multi-track video editing, and FFmpeg worker pipelines.
- PNG/PDF/PPTX/DOCX export, print production, publishing, and custom domains.
- Comprehensive cross-browser, mobile, accessibility, and security audits.

The long-term target remains a modular creative ecosystem spanning design, AI, media, collaboration, automation, and developer tooling. New work should extend the existing modules and preserve the passing baseline rather than replacing working features with mockups.
