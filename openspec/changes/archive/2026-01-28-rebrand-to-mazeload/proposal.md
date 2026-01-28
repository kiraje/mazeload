## Why

The extension is undergoing a rebranding effort to establish a new identity. We need to rename the product from "Yape" to "MazeLoad" to reflect this new brand.

## What Changes

- Update extension name in `manifest.json`.
- Update visible UI text (titles, headers, popups) to say "MazeLoad".
- Update internal references where appropriate (variables, comments) if they are user-visible or confusingly named.
- Replace icons/assets if new brand assets are provided (or placeholder them).

## Capabilities

### New Capabilities
- `app-identity`: Defines the branding elements, names, and visual identity requirements for MazeLoad.

### Modified Capabilities
<!-- None -->

## Impact

- `manifest.json`: Name and description fields.
- `popup.html`, `options.html`: UI textual content.
- `background.js`: Context menu titles (e.g., "Download with Yape" -> "Download with MazeLoad").
