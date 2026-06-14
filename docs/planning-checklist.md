# Detail Page Editor Planning Checklist

## Current Prototype

- React, TypeScript, Vite, and Tailwind frontend scaffold
- Template, upload, element, AI, brand, and commerce side panels
- Long-form detail page canvas with desktop and mobile preview modes
- Basic element selection, dragging, property editing, layers, and export panels
- Mobile webview-oriented bottom panel

## MVP Requirements

### Editing Engine

- Resize handles for every selectable element
- Rotation handles and numeric rotation control
- Multi-select, group, ungroup, lock, hide, and duplicate
- Snap guides, alignment guides, spacing tools, and grid controls
- Real undo and redo history
- Keyboard shortcuts for copy, paste, delete, move, zoom, and save

### Document Model

- Versioned project schema
- Section schema with dimensions, background, platform presets, and ordering
- Element schema for text, image, shape, icon, table, review, FAQ, and product info
- Asset schema for uploaded images, derived images, and AI outputs
- Brand kit schema for colors, fonts, logo, tone, and reusable styles
- Local persistence first, then API persistence

### Image Tools

- Crop, mask, flip, rotate, and fit/fill controls
- Brightness, contrast, saturation, sharpness, and filter controls
- Background removal API integration
- Object removal or cleanup API integration
- Background replacement and product studio presets
- High-resolution upscaling and compression

### Detail Page Blocks

- Hero section
- Problem and solution section
- USP section
- Benefit cards
- Comparison table
- Ingredient or specification table
- Size chart
- Review and rating block
- FAQ block
- Shipping, exchange, warning, and certification block

### Commerce Presets

- Own mall
- Smart Store
- Cafe24
- Coupang
- Open market presets
- Per-platform width, file size, split image, and thumbnail checks

### Export

- Single long image export
- Section-split image export
- PNG, JPG, WebP, PDF, and HTML export
- Webview preview
- Mobile-safe text and image validation
- File-size optimization and compression warnings

## Next Phase

- AI page generation from product name, images, target audience, and key benefits
- AI copy generation for hero, USP, FAQ, and review summary
- Automatic translation for English, Japanese, and Chinese
- Brand kit enforcement
- Shared templates and reusable sections
- Comments, approvals, version history, and share links

## Product Decisions To Confirm

- Whether the primary output is image-only or image plus HTML
- Whether mobile webview supports full editing or preview and light edits only
- Which commerce platform should be optimized first
- Whether AI features are part of MVP or the second release
- Whether this is a single-user editor first or a team workflow from day one
