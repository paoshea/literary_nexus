---
name: Optional book tags
description: Book creation must remain independent of AI tag suggestions.
---
Nexus Tag Suggestions are optional and must not be a prerequisite for creating or saving a book.

**Why:** The user reported a provider error followed by a timeout while creating a book, and explicitly required book creation not to depend on suggestions.

**How to apply:** Keep tag requests explicitly initiated in book creation, preserve saving during suggestion errors or pending requests, and keep unsaved tags local until a book exists.
