# Manual QA — EU/ACC footer branding

## Verdict

PASS — confidence high. The supplied desktop (1280px) and mobile (375px) captures both show the EU/ACC badge rendered beside “Build with Codex” on one horizontal footer line. Source inspection confirms the badge is an anchor to `https://www.eu-acc.ro/` containing the official SVG asset `https://www.eu-acc.ro/eu-acc-logo-white.svg`; the attribution container is explicitly nowrap.

## manualQa

### surfaceEvidence

| scenario id | criterion reference | surface | exact invocation | verdict | artifactRefs |
|---|---|---|---|---|---|
| footer-branding-desktop | EU/ACC branding appears on same footer line as Build with Codex at desktop width | Browser UI, Board footer at 1280px | Open supplied screenshot `/Users/alex.constantin/.agent-browser/tmp/screenshots/screenshot-1784308983049.png`; inspect footer attribution row | PASS | `shot-desktop`, `layout-source`, `css-source` |
| footer-branding-mobile | EU/ACC branding remains on same footer line as Build with Codex at 375px | Browser UI, Board footer at 375px | Open supplied screenshot `/Users/alex.constantin/.agent-browser/tmp/screenshots/screenshot-1784308985548.png`; inspect footer attribution row | PASS | `shot-mobile`, `layout-source`, `css-source` |
| footer-branding-contract | Badge target and official SVG source match requested contract | Render source | Read `src/pages/layout.tsx` (`EuAccBadge`) and `public/components.css` footer rules | PASS | `layout-source`, `css-source` |

### adversarialCases

| scenario id | criterion reference | adversarial class | expected behavior | verdict | artifactRefs |
|---|---|---|---|---|---|
| footer-branding-narrow | Mobile same-line requirement | narrow viewport / wrapping | At 375px, both attribution badges stay in one horizontal row without clipping or wrapping | PASS | `shot-mobile`, `css-source` |
| footer-branding-asset | Official SVG requirement | external asset availability / wrong asset | Rendered EU/ACC badge uses the official white SVG URL and is visibly present | PASS | `shot-desktop`, `shot-mobile`, `layout-source` |
| footer-branding-target | Link destination requirement | incorrect href | Clicking EU/ACC badge should navigate to `https://www.eu-acc.ro/` (new tab allowed by target) | PASS | `layout-source` |

### artifactRefs

| id | kind | description | path |
|---|---|---|---|
| shot-desktop | screenshot | Fresh 1280px browser capture showing footer attribution row | `/Users/alex.constantin/.agent-browser/tmp/screenshots/screenshot-1784308983049.png` |
| shot-mobile | screenshot | Fresh 375px browser capture showing footer attribution row | `/Users/alex.constantin/.agent-browser/tmp/screenshots/screenshot-1784308985548.png` |
| layout-source | source | Layout footer, `EuAccBadge`, exact href and official SVG src | `/Users/alex.constantin/pers/formidable-products/src/pages/layout.tsx` |
| css-source | source | Footer attribution flex and nowrap rules | `/Users/alex.constantin/pers/formidable-products/public/components.css` |

## Blockers

None. No [product] or [evidence] blockers observed.
