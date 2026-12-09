# Pre-publication Quality Gate (PPQG) — v1.2
Effective: 2026-12-08. Applies to every new research page, translation and substantive update of the academic website.

## Binding release rule
No public publication or substantive public update until every applicable gate below is PASS, with recorded evidence, and the site owner has authorized release where required. Averages or scores cannot compensate for a failed mandatory check. FAIL or NOT VERIFIED means HOLD. N/A requires a specific rationale and must never be used to bypass a material requirement. Prepare in a separate branch, preserve the last accepted design and working functionality, and record the base commit and rollback plan. Emergency correction of inaccurate public information is handled transparently with owner authorization and a documented scope, then verified. No unverified claim of deployment, visual quality, accessibility compliance or scientific reproduction.

## Mandatory gates
### G1 — Bibliographic identity and sources
- Verify title, author order, year and exact online publication date where known, publication type, venue, volume, pages, DOI, original publisher and full text links against primary sources.
- Display canonical identity Okba Abdelaoui (one l), or Arabic عقبة عبداللاوي. Link verified ORCID directly to the author name, including co-authors where verified; no exposed duplicate ORCID numbers next to names. Preserve original published spelling in bibliographic citations, citation export and source-specific metadata; identify variants in structured author identity.
- Verify publication versus conference dates, license, permitted adaptation, attribution and any correction/retraction affecting scientific interpretation. Never invent identifiers or facts.

### G2 — Scientific and methodological accuracy
- Independently check every material number, sign, precision, significance mark, standard error, model specification, equation, variable, sample, time span and table/page locator against the original publication.
- Distinguish association, prediction and causation; individual significance versus tests of differences; estimated versus derived versus illustrative values. Preserve exact published values and identify any correction or derived calculation without presenting it as an original estimate.
- Identify measurement units, data sources, estimation assumptions, diagnostics, limitations and reproducibility prerequisites. Mark unavailable data explicitly. Never imply full replication without original inputs, code and verification.
- Interpret conflicting evidence, methodological constraints and source integrity in a responsible scholarly authorial voice.

### G3 — Editorial quality and authorial identity (AA-AWEI)
- Write concise, rigorous, analytically substantive academic prose with a clear original contribution; avoid inflated claims and superficial restatement.
- Use the author's scholarly voice, not an external review or draft-production voice. Separate complete abstract, research brief, methodological clarification and new educational content. Keep correction and attribution transparent without draft labels or process chatter.
- Arabic text uses precise scientific language, avoids unnecessary tanween and semicolons, and provides English technical terms in parentheses when useful.
- Verify full Arabic and English content parity: same scientific scope, equations, tables, key results, limitations, FAQs, interactive controls and source references. No shortened or partial translation in place of the approved content.

- Authorial clarification protocol: express substantive corrections, methodological clarifications, additions and scholarly enrichment as the authors' own responsible scientific clarification, not as an external reviewer report. State what is corrected or extended, its logical or empirical basis and whether the published estimates change. Never imply a publisher-issued correction, new estimation, or endorsement by all co-authors without evidence. Preserve the original source, evidence and attribution; use owner approval for authorial additions.
- Public-facing copy must read as a finished academic publication. Remove all draft, revision-workflow, prompt, assistant/chat, AI-dialogue, internal QA, production or review-process language. Keep internal logs and gate reports outside the public research page. This does not override legally or ethically required disclosure or scientific transparency. A substantive correction must not be hidden.

- Mandatory authorial voice check in both languages: every clarification, caveat, criticism, correction and extension must be framed as a substantive scholarly argument (its scientific rationale, interpretation and implication), not as a report on the editing or verification process. Avoid public formulations such as “the author preferred”, “we preserved the printed value”, or “the page was prepared”; retain necessary provenance and uncertainty in publication-ready disciplinary language. Distinguish author-supplied claims from independently established facts without implying co-author or publisher approval. Keep administrative verification logs internal. Review all such passages for conceptual depth, precision, bilingual parity and finished-publication tone before release.

- Integrate scholarly source links into the in-text author–year citation (or relevant scholarly name) when a verified DOI or authoritative source URL is available. Do not append redundant standalone links or raw URLs to analytical paragraphs. Preserve full bibliographic references where needed and distinct functional links for evidence, data and full-text access. Apply consistently to both languages.

### G4 — Editorial design and dual visual identity
- Reuse the accepted shared academic page template, layout, navigation, palette, spacing, CSS tokens and footer. Do not invent a separate hero layout for an individual study.
- A distinct, professional subject image belongs to discovery cards and social sharing, not beside the title inside a standard article hero. Supply optimized WebP and JPEG for discovery/social (or a documented compatible equivalent), correct aspect ratio and appropriate alt metadata. It must not imply empirical data.
- A separate, scientifically faithful graphical abstract belongs inside each study page; create language-appropriate EN and AR versions, readable labels, intentional composition, clear mechanisms/results and limits of inference. No decorative graphics masquerading as evidence.
- Apply shared Arabic typography: Noto Naskh Arabic for primary editorial headings and Noto Sans Arabic for body/interface, with balanced weights and line heights; preserve correct RTL and LTR handling for equations, identifiers and English terms. Verify typography actually renders.
- Inspect image quality, crop, contrast, layout, hierarchy, spacing, typography, line breaks and visual consistency in both languages.

### G5 — Interactive research and evidence
- Include study-specific interactive instruments tied to the actual methodology and original evidence, not generic or decorative controls. Test every option, threshold, state, boundary and reset where applicable.
- Include accessible static tables/alternatives; exact coefficient/SE/significance and source map where applicable; CSV/JSON exports with provenance, definitions, units and license; valid citation download.
- Check numerical computations against independent reference cases; distinguish approximated intervals and conditional scenarios from reproduced estimates or out-of-sample forecasts. Do not fabricate raw data or fitted models.

### G6 — Discovery and integration
- Validate canonical URL, reciprocal hreflang (en/ar and x-default), descriptive title/description, citation metadata, JSON-LD identity graph, publisher/DOI/ORCID links, social cards with supported image formats and descriptive alt, sitemap, robots/indexability.
- Integrate both pages into the homepage/publication library, detailed catalogue, evidence lab, related research and relevant search/filter metadata; verify counts and navigation. Do not promise indexing/ranking/citation gains.
- Where authorized, update discovery submissions after public deployment; preserve privacy consent and analytics configuration.

### G7 — Technical, accessibility and visual verification
- Validate changed HTML/CSS/JS and JSON/CSV/SVG as applicable, unique IDs, anchors, local asset paths, external links and interaction behavior. Compare changes with last accepted template; check regression risk.
- Render both languages on actual browsers at representative widths (e.g. 375–390 px phone, 768 px tablet, 1280–1440 px desktop). Inspect screenshots for clipping, overflow, image cropping, legibility, text direction, typography, navigation and interaction; distinguish browser rendering from DOM mocks.
- Check keyboard navigation, visible focus, alternative text, semantics, contrast, zoom/reflow, labels and status announcements against WCAG 2.2 AA targets. Record actual tests, not blanket compliance claims.
- Check performance and asset weight, console errors, broken links, privacy/consent, security and preservation of existing integrations. Record environment, viewport and evidence. If a browser is unavailable, mark required visual checks NOT VERIFIED and HOLD.

### G8 — Release control and post-publication checks
- Provide a per-release gate report (PASS/FAIL/NOT VERIFIED/N/A) with commit, evidence, limitations, actions, rollback reference and owner authorization. No unresolved mandatory item before merge/deploy.
- After authorized release, verify deployment status and public URLs, language switching, original-source links, mobile/desktop presentation, evidence files, interactive functions and metadata. If regressions are discovered, correct or roll back using an approved safe process.
- Record published commit and actual verification outcome. Public deployment and search indexing are separate states.

## Release states
PREPARATION → SCIENTIFIC / EDITORIAL / DESIGN / TECHNICAL QA → HOLD or READY FOR APPROVAL → AUTHORIZED RELEASE → DEPLOYED (verification pending) → VERIFIED PUBLICATION.
Use READY FOR APPROVAL only when all applicable mandatory checks passed. Use VERIFIED PUBLICATION only after actual live checks. Owner approval does not replace verification.

## Governance
This policy is cumulative and applies to all later work, including existing pages when materially revised. Revisions are versioned and must preserve validated decisions unless the owner explicitly authorizes a change. The PR checklist is a procedural control, not an automated branch-protection rule. Automated checks supplement scientific and visual human review rather than replacing them.
