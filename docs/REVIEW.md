# Profile redesign review

## Completed

[Layer print](DIRECTION.md) uses a three-layer code illustration, a warm neutral surface, orange accents and teal details. The portrait and project names stay personal. The banner no longer has to carry the code, badges, contact links and statistics. The native Markdown list keeps all six projects readable and clickable where a repository was verified.

The generator writes nine local designs in two themes, the README and two small public data caches. The separate snake workflow still publishes two images on output. Its colors come from the same palettes. GitHub, email and LinkedIn are native links. The existing view counter remains external.

## Tested in Chrome 159 with Playwright

The image proofs show all local SVGs through img elements. Before images come from commit 0b92cbb. The former projects graphic was included for comparison even though the old README used a table. The new project divider precedes real Markdown links in the README. The separate Markdown previews use Marked with approximate GitHub spacing and exclude external images to keep the tests offline.

| Width | Dark before → after | Light before → after |
|---|---|---|
| 375 | [Before](screenshots/before-dark-375.png) → [After](screenshots/after-dark-375.png) | [Before](screenshots/before-light-375.png) → [After](screenshots/after-light-375.png) |
| 768 | [Before](screenshots/before-dark-768.png) → [After](screenshots/after-dark-768.png) | [Before](screenshots/before-light-768.png) → [After](screenshots/after-light-768.png) |
| 830 | [Before](screenshots/before-dark-830.png) → [After](screenshots/after-dark-830.png) | [Before](screenshots/before-light-830.png) → [After](screenshots/after-light-830.png) |

| README preview | Desktop | Phone |
|---|---|---|
| Dark | [830 px](screenshots/readme-dark-830.png) | [375 px](screenshots/readme-dark-375.png) |
| Light | [830 px](screenshots/readme-light-830.png) | [375 px](screenshots/readme-light-375.png) |

### Pass 1 · Visual

- Compared both themes at matching widths. The old banner’s roughly 4 px phone labels and late reveals obscured most content. Separated cards wrap to a centered column when they do not fit.
- Recentered the portrait, clarified the code brackets, enlarged badge initials, adjusted spacing and removed duplicate headings. All six local layout checks and six Markdown theme checks passed without horizontal overflow. All nine image sources switched with the browser’s color preference.
- The smallest declared text at 375 px is 12.5 px in the wide panels. The lowest measured text-token contrast against background and surface was 6.99:1 dark and 5.66:1 light. These checks cover generated text, excluding decorative strokes and external services.

### Pass 2 · Motion

- Examined the [initial image proof](screenshots/first-dark-375.png) and paused the SVG at [0](screenshots/role-0.png), [7](screenshots/role-7.png), [13](screenshots/role-13.png) and 18 seconds. Only one title was visible at each sample. At 18 seconds it returned to the opening title.
- Checked reduced motion in [dark](screenshots/reduced-dark-375.png) and [light](screenshots/reduced-light-375.png). The hero img was pixel-identical seven seconds apart with this preference enabled. Decorative bar draws are finite.
- A 60-interval animation-frame scroll sample in each of six concurrent Chromium views measured 53–60 frames per second in the final run. This is a local timing sample, not a mobile hardware benchmark.

### Pass 3 · Engineering

All ten Python tests passed, including XML parsing, local references, duplicate IDs, escaping, odd characters and emoji, empty or corrupt data, private repository exclusion, invalid credentials and HTTP 403/429 simulations, missing fields, timeouts, calendar gaps, contrast, text size, README paths, alt text and regenerated output. Ruff 0.14.10 passed formatting and lint checks. PyYAML 6.0.3 parsed both workflows. Pinned hashes were checked against upstream tags and input names against the pinned action manifests. There was no pre-existing test or lint configuration.

Verified public data with a live anonymous fetch. All five linked projects, the GitHub account and the two existing snake URLs returned HTTP 200. Flowboard’s own README identifies its MERN stack. CiteCrawl’s README and package identify the website chat project. The previous streak service returned 403 and the former graph service returned 402. Both sections now use the public GitHub calendar.

## Measured performance

Decimal KB on Windows, per file. The two new variants have equal sizes in this snapshot. The baseline column shows the original dark or only variant unless otherwise indicated.

| Design | Before KB | After KB per theme |
|---|---:|---:|
| Banner | 1102.622 dark / 1102.640 light | 7.511 |
| Developer ID | 156.063 | 76.533 |
| Code editor | Embedded | 2.643 |
| Tech badges | Embedded | 4.483 |
| Projects | 6.298 unused | 1.807 |
| Stats | 4.221 | 2.435 |
| Languages | 5.372 | 3.746 |
| Milestones | 5.623 | 2.508 |
| Streak and contribution graph | External | 3.938 |

The six original generated files totaled 2376.541 KB. The 18 new ones total 211.208 KB, a 91.1% reduction. The old orphan projects.svg is excluded from the original generation total. These sums exclude the README, screenshot documentation, cache files and network services.

Single subprocess measurements on Python 3.11.9 include startup. The original failed-network run took 0.402 s and used sample values. The redesigned clean-tree run with network unavailable took 0.563 s using both caches. Explicit offline regeneration took 0.476 s and was byte-identical. A successful live run during development took 14.066 s including GitHub requests. There was no live baseline for a network speed comparison.

## Not verified

Firefox and WebKit Playwright binaries were unavailable. LinkedIn denied the automated request with HTTP 999. Its supplied profile path was retained. The counter was not fetched to avoid generating extra views. Mail delivery was not tested. GitHub sanitization, image proxy caching, branch rules, live scheduled workflow execution and the recolored snake on output remain unverified. No branch was pushed or workflow dispatched.

See [development instructions](DEVELOPING.md) for regeneration, checks and publication.
