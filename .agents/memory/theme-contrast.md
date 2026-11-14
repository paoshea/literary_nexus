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

For SVG icons, inspect the painted path/polyline descendants as well as the
parent SVG. Global theme rules can give each shape its own dark `color`, so
`stroke="currentColor"` stays dark even when the SVG element computes to white.
**Why:** Header measurements reported high contrast on the parent SVG while the
actual light-theme screenshots still showed black icon shapes.
**How to apply:** Check actual shape color/stroke and the screenshot; include
descendant overrides in regression tests rather than testing only the button or SVG.
