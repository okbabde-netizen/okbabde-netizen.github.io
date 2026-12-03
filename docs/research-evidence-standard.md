# Research Evidence Hub v2.0

Reusable publication standard (24 components)

1. Bibliographic metadata
2. Research highlights
3. Abstract or explicitly labelled research summary
4. Graphical abstract
5. Research context
6. Research gap
7. Related research questions
8. Original contribution
9. Theoretical framework
10. Data and variables
11. Methodology and econometric models
12. Key empirical findings
13. Empirical evidence hub
14. Interactive visualizations with static fallback
15. Economic interpretation
16. Policy implications
17. Limitations and interpretation boundaries
18. Research FAQ
19. Related publications
20. Future research directions (label proposed extensions)
21. Machine-readable evidence CSV/JSON
22. Data and code availability
23. Cite this research
24. DOI and full text access

Release gates: verify original bibliography and licence; independently compare every numeric cell and significance marker against the published source; preserve missing values and units; distinguish models from inference variants; document discrepancies; ensure canonical URL and valid structured data; validate HTML, JavaScript, keyboard and mobile behavior; check links; reconcile CSV/JSON/HTML; verify privacy integration; obtain publication approval before merging. Missing components must be explicitly documented, not invented.

Evidence exports are transcriptions, not replication datasets. No claims of causation without identification. The first implementation is the reference implementation in main; final live-site verification remains a release gate.

## Presentation standard: progressive disclosure

Keep highlights, summary, graphical abstract, research gap, contribution, findings, interpretation, limitations, evidence explorer, citation and downloads visible. Use native details/summary for theoretical motivation, variable details, study specifications, individual FAQ answers, data/code availability and future research. Keep all scientific text in initial HTML. Provide unique anchor IDs, an article contents navigation, and keyboard-accessible expand/collapse controls. On large screens use a compact sticky top navigation; on small screens collapse the contents list. Preserve static tables and no-JavaScript access.

## Reference implementation and release record

- renewable-energy.html; article-reading.js; renewable-energy-evidence.js.
- Evidence QA runs 47047109604 and 47047116473: success (3 December 2026); 390px and 1280px Chromium, 28 explorer combinations, disclosure controls, anchors, automated axe checks. Automated checks do not certify WCAG 2.2 AA.
- Merge dc2a9925767993f73763d8a2f20f86065ad8b820. Live v2 visual check, external markup validation, privacy integration across the site and renewed search crawl remain unverified.
- Public identity: Okba Abdelaoui – Academic Research & Publications. Research Impact 2030 is internal only.
