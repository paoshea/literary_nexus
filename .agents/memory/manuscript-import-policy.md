---
name: Manuscript import policy
description: Approved scope and preservation rules for importing entire manuscripts.
---
The first whole-manuscript importer supports Markdown and TXT only.

**Why:** The user selected Markdown and TXT when offered broader DOCX/PDF support.

**How to apply:** Do not silently treat DOCX/PDF as supported whole-manuscript imports; existing single-chapter upload capabilities are separate.

Manuscript import must preview chapter splits before confirmation, append unpublished drafts without replacing existing chapters, and allow the owner to read the complete draft privately.

**Why:** The user accepted this workflow after a production book was created without its selected manuscript being imported. Publishing chapters is not a workaround for private preview.

**How to apply:** Keep original source files private with environment-separated App Storage keys, preserve front matter and content through splitting, and never import or publish an existing production manuscript without authorization.

For full-page draft reading, prefer opening the owner-authorized HTML in a new tab rather than weakening the embedded preview's sandbox to measure its height.

**Why:** The user approved either full-height reading or an explicit new-tab button and scrolling hint. The latter preserves script isolation while removing the need for nested scrolling.

**How to apply:** Keep the preview sandbox and owner checks intact; do not add script execution or same-origin privileges merely to auto-resize imported manuscripts.

Reader cleanup must preserve stored manuscript text: render Markdown and suppress an exact repeated opening title only for display. Count navigation as sections when front matter is included.

**Why:** The user wants readable imported manuscripts without editing their original chapters, and front matter must not make “Chapter 2” appear to be chapter 3.

**How to apply:** Preserve export/source text and distinguish section position from the author's chapter titles.
