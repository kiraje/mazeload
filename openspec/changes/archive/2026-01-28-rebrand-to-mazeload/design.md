## Context

The extension is currently named "Yape". We are rebranding it to "MazeLoad". This involves updating the visible name, internal references where they are user-facing, and ensuring consistency across the extension's surface area (manifest, popup, options, context menu).

## Goals / Non-Goals

**Goals:**
- Replace all user-visible instances of "Yape" with "MazeLoad".
- Update the extension manifest to reflect the new name.
- Ensure the extension continues to function identically (no functional regression).

**Non-Goals:**
- Changing the codebase's internal variable names (e.g., `yape` variables) unless they leak into the UI.
- Creating new logo assets (we will reuse existing ones or assume they are provided, but the code will just point to them).
- Changing the folder structure of the project (e.g., the root folder name is out of scope for the extension code itself, though locally it might change).

## Decisions

### Decision 1: Textual Replacement Strategy
We will perform a targeted replacement of "Yape" -> "MazeLoad" in:
- `manifest.json` (Name, description)
- `popup.html` (Title, headers)
- `options.html` (Title, headers)
- `background.js` (Context menu title)

We will NOT blindly find-and-replace across the entire codebase to avoid breaking internal logic or comments that refer to the old project name historically, unless it's clearly a display string.

### Decision 2: Asset Handling
We will keep the existing file names for icons (`icon.png`, etc.) to avoid breaking `manifest.json` references unnecessarily, unless the file names themselves are "yape.png". Currently, they seem generic (`icon.png`), so we can leave them as is. If new assets are provided later, they can just overwrite these files.

## Risks / Trade-offs

- **Risk:** Missed references in dynamically generated text.
  - **Mitigation:** Search for "Yape" string literals in all `.js` files.
- **Risk:** Breaking the "Download with..." context menu if the ID matches the name.
  - **Mitigation:** The ID is `yape`. We will keep the ID as `yape` to ensure internal consistency and avoid migration issues, but change the *title* to "Download with MazeLoad". User sees the title, not the ID.
