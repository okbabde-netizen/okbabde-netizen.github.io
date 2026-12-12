# ASDIF stage 1 — isolated candidate generation

Base: main at 33ecad662aee3a5b1c9389e1ad7f1cd6958e0878. No changes to main, robots.txt, the IndexNow key or workflow, production publishing, catalogue metadata or evidence. The existing research catalogue, thematic index and guides catalogue are authoritative for registered pages; eight navigation URLs are explicit. Any unregistered tracked HTML that is not a technical verification page or noindex blocks the candidate. Existing sitemap removals require review. Canonical URLs and reciprocal Arabic/English metadata are checked before generation.

Run locally with full Git history: python3 .github/scripts/asdif_sync.py --output /tmp/asdif-candidate

Outputs are outside the repository. Compare the candidate sitemap and llms.txt with existing files; the workflow also executes existing QA. The lastmod value is a conservative maximum of the prior date and page commit date, a proxy that requires editorial review for meaningful change. Atom membership is checked; missing Arabic alternate links are reported without rewriting publication dates or summaries. The candidate is not submitted to search engines. No claim of indexing or AI citation follows from these tests.

Next release gate: review candidate diffs and actual CI outcomes, resolve failures, test applying the outputs on the branch with existing QA, then review the release separately. Preserve successful post-deployment IndexNow fingerprint notification and verify public HTTP after publication. No automated commit using GITHUB_TOKEN and no write permission escalation.
