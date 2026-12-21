# Content withheld from the public site

These components remain in source for completion. `src/publication-readiness.css`
hides them without leaving layout space or exposing their links to keyboard users.
Do not restore draft copy merely by removing its approval disclaimer.

- About testimonials and client-story gallery: need real client quotes, attribution,
  permission to publish, and approved story summaries.
- About numbers/achievements: need verified figures and sources. Existing values
  are sample metrics. The selected-work card nested here is withheld too.
- About journey: all milestones and descriptions are placeholders.
- Director messages are approved directly by the directors and excluded from this
  cleanup. Their existing content and behavior remain unchanged.
- Work practice/challenge filters: inferred classifications need project review.
- Insights report/news cards: sample content, no approved publication yet. Their
  filter tabs are omitted. Existing article summaries remain; generic homepage
  links are removed until real article URLs are supplied.
- Practice deliverables and methodology/approach: explicitly illustrative content
  needs confirmation before restoration.
- Case studies remain visible by request. Their content is managed through the Case
  Studies collection; see case-studies-cms.md. Empty optional sections are omitted.
- Contact form: hidden automatically when no valid service request endpoint is
  configured; visitors can email Brandship instead. A configured endpoint restores
  the form. Verify delivery and uploads before publishing that configuration.

After adding approved content, remove its relevant hiding selectors and restore
navigation only to sections that are visible. Rebuild with `npm run build`.
