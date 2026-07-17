# Manual QA — final EU/ACC footer branding

## Verdict

PASS. Live browser scenarios at 375px and 1280px show both footer badges rendered in the same horizontal row. Both anchors are 40px high with identical top coordinates per viewport; CSS uses `flex-wrap: nowrap`. Source uses the requested official EU/ACC SVG URL and the requested `https://www.eu-acc.ro/` destination. The external SVG asset returned HTTP 200 and rendered with non-zero natural dimensions.

## manualQa

### surfaceEvidence

| scenario id | criterion reference | surface | exact invocation | verdict | artifactRefs |
|---|---|---|---|---|---|
| footer-final-mobile | Same footer row at mobile width | Browser UI, Board footer at 375x900 (full-page capture) | `agent-browser set viewport 375 900 && agent-browser open http://127.0.0.1:4173/board && agent-browser wait --load networkidle && agent-browser screenshot --full /Users/alex.constantin/.agent-browser/tmp/screenshots/qa-footer-mobile-375-full.png` | PASS | `shot-mobile`, `geometry`, `layout-source`, `css-source` |
| footer-final-desktop | Same footer row at desktop width | Browser UI, Board footer at 1280x900 (full-page capture) | `agent-browser set viewport 1280 900 && agent-browser reload && agent-browser wait --load networkidle && agent-browser screenshot --full /Users/alex.constantin/.agent-browser/tmp/screenshots/qa-footer-desktop-1280-full.png` | PASS | `shot-desktop`, `geometry`, `layout-source`, `css-source` |
| footer-final-contract | Official SVG branding and link contract | Rendered source plus live asset request | `nl -ba src/pages/layout.tsx | sed -n '23,27p'` and `curl -i --max-time 15 https://www.eu-acc.ro/eu-acc-logo-white.svg` | PASS | `layout-source`, `asset-http`, `geometry` |

### adversarialCases

| scenario id | criterion reference | adversarial class | expected behavior | verdict | artifactRefs |
|---|---|---|---|---|---|
| footer-final-narrow-wrap | Mobile same-line requirement | narrow viewport / wrapping | At 375px, badges stay side-by-side without wrapping or clipping | PASS | `shot-mobile`, `geometry`, `css-source` |
| footer-final-asset | Official SVG requirement | external asset availability / wrong asset | EU/ACC badge loads the official white SVG, visibly renders, and has non-zero natural dimensions | PASS | `shot-mobile`, `shot-desktop`, `asset-http`, `geometry` |
| footer-final-target | Link destination requirement | incorrect href / target | Activating the EU/ACC badge opens `https://www.eu-acc.ro/` | PASS | `link-click`, `layout-source` |

### artifactRefs

| id | kind | description | path |
|---|---|---|---|
| shot-mobile | screenshot | Full-page live Board capture at 375px showing footer badges side-by-side | `/Users/alex.constantin/.agent-browser/tmp/screenshots/qa-footer-mobile-375-full.png` |
| shot-desktop | screenshot | Full-page live Board capture at 1280px showing footer badges side-by-side | `/Users/alex.constantin/.agent-browser/tmp/screenshots/qa-footer-desktop-1280-full.png` |
| geometry | browser-output | Live DOM geometry, href, image natural size, and nowrap measurements at both viewports | `/Users/alex.constantin/pers/formidable-products/.omo/evidence/footer-branding/qa-footer-geometry.json` |
| asset-http | http-response | HTTP 200 and SVG content headers for official external asset | `/Users/alex.constantin/pers/formidable-products/.omo/evidence/footer-branding/qa-eu-acc-asset-headers.txt` |
| link-click | browser-action | New-tab activation result for EU/ACC badge | `/Users/alex.constantin/pers/formidable-products/.omo/evidence/footer-branding/qa-eu-acc-link-click.txt` |
| layout-source | source | `EuAccBadge` href, official SVG src, and footer composition | `/Users/alex.constantin/pers/formidable-products/src/pages/layout.tsx:23` |
| css-source | source | Footer flex alignment, nowrap, and 40px badge minimum | `/Users/alex.constantin/pers/formidable-products/public/components.css:245` |

## Blockers

None.
