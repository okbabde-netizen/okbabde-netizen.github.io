# Maintaining the bilingual academic profile (AICA)

The published profile is a selected professional record, not the private administrative CV. Edit `academic-profile-data.json` first. The data model includes stable IDs, bilingual titles, dates at documented precision, source locators and links to the existing website catalogue. Do not add names of students, private contact details, unpublished personal information, or the original CV. Preserve record IDs; correct a record in place rather than duplicating it.

## Incremental update
1. Verify the underlying record. For a new paper, first publish its verified bilingual article pages in the normal site workflow. Add its stable reference key, Arabic and English titles/URLs, year and source to researchReferences; link it to relevant domain(s) and method(s) only where supported. For a new book, project, supervision topic, appointment or contribution, add one record with stable ID and both languages, documented date (null only for an undated doctoral topic), and source. Treat recorded appointments as historical unless confirmed current.
2. Set asOf to the date of the actual approved academic record update. Keep existing dates and IDs unchanged unless correcting evidence.
3. Run `node .github/scripts/aica_sync.mjs` from repository root. It regenerates the record-bearing content of all seven sections into the existing static HTML shells; no browser JavaScript or external service is needed for content discovery. The canonical identity, hero, narrative notes, and navigation remain editorial templates, not generated from the registry, and must be reviewed when those change.
4. Run `node .github/scripts/aica_sync.mjs --check`. The check validates bilingual content, unique IDs, classified references, local bilingual URLs, date precision, source fields, and a simulated incremental addition without writing it. It rejects stale HTML. Review the diff and browser screenshots.
5. Open a separate PR; require the profile and all applicable site tests to pass, verify visual and privacy review, merge only then, and verify deployed pages, sitemap and discovery files. New academic sections may need a deliberate template and schema change.

## Verification
Source locators describe provenance, not independent certification. Do not invent a date, project identifier, affiliation, DOI or bibliometric count. Future private reconciliation and documentary verification remain separate from this public registry. Neither automated validation nor a recorded source proves a credential. New sources must be checked by an editor.
