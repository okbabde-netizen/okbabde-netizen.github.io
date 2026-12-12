# ASDIF — discovery synchronization and release gate

This is a read-only CI validation framework with a separate explicit local generation command. The existing research catalogue, thematic index and guides catalogue are authoritative; eight navigation URLs are explicit. Unregistered tracked HTML blocks generation unless technical or noindex. Existing sitemap removals require explicit editorial review. Canonical URLs and reciprocal Arabic/English metadata are checked.

Generate outside the working tree: python3 .github/scripts/asdif_sync.py --output /tmp/asdif-candidate
Apply locally before committing: python3 .github/scripts/asdif_sync.py --output /tmp/asdif-candidate --apply
Check for drift without changes: python3 .github/scripts/asdif_sync.py --output /tmp/asdif-candidate --check

Edit .github/discovery-dates.json only for meaningful changes, not visual changes or builds. The initial dates are inherited from the existing sitemap, not independently authenticated historical modification dates. Unknown dates may be omitted. A new publication feed entry requires an explicitly recorded page date and verified feedSummary or interpretation in the research catalogue. Existing summaries and entry dates are preserved; missing Arabic alternate links are synchronized. The three generated files must be committed together with catalogue changes. CI runs unit tests, deterministic regeneration and existing discovery/evidence/thematic audits. No bot self-push or write permission escalation. IndexNow stays a separate post-publication workflow. No guarantee of indexing or AI citations follows from these checks.
