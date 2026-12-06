# Academic Mobile Experience 1.0
Mobile-specific refinement of the approved V3.3 desktop composition. No changes to academic content, portrait asset, editorial covers, structured data, privacy or evidence.
- Compact navigation with always-visible search and language switch and accessible disclosure menu; no-JS fallback retains all links.
- Portrait and academic identity occupy a shared row, not stacked full-width blocks. Description, actions and all academic identifiers remain visible, not truncated.
- Targets: nav <=76 CSS px, hero <=480 CSS px at 320–540 px, no horizontal overflow or clipping, touch targets at least 44 px for primary mobile controls. Actual height depends on language, text zoom and viewport; vertical scrolling remains legitimate.
- Preserve V3.3 desktop geometry at 1474 px; test 320/360/390/430/540/768/1024/1280/1440/1474 px in both languages, with consent denied or mocked, no real analytics. Review actual screenshots before publication.
- Automated Chromium/Axe/Lighthouse checks are not proof of full WCAG conformance or physical-device compatibility.
