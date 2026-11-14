---
name: Theme contrast
description: Blue-hour is a separate theme class; gray utility overrides can undo local contrast choices.
---

Check light, blue-hour, and explicit dark when validating contrast. The sidebar's
dark-looking mode is blue-hour, not necessarily the `dark` class. Global gray text
overrides can apply theme foreground colors to a light card.
**Why:** A theme-foreground subtitle looked correct in source but failed visually
on a translucent banner; blue-hour also bypassed dark-only background variants.
**How to apply:** Use explicit, opaque text/background pairs for contrast-critical
cards, avoiding overridden gray utilities; verify computed colors, not just class names.
