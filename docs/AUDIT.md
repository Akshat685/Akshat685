# Profile audit at 0b92cbb

The worktree was clean before switching to profile-redesign. The repository contained one workflow and no dependency, test, lint or formatter configuration. The PDF is a guide. The standalone PNG is unused by the generator. It loads both char_*_b64.txt files at import.

## Baseline measurements

Windows Python 3.11.9, subprocess wall clock 0.402 s including startup, anonymous, sandbox DNS unavailable (11001). The script printed a warning, then incorrectly reported live data. Sizes are bytes on disk divided by 1,000, including Windows line endings.

| Asset | Producer | KB |
|---|---|---:|
| banner.svg | banner_svg dark | 1102.622 |
| banner-light.svg | banner_svg light | 1102.640 |
| lanyard.svg | lanyard_svg | 156.063 |
| stats.svg | stats_svg | 4.221 |
| langs.svg | langs_svg | 5.372 |
| trophies.svg | trophies_svg | 5.623 |
| projects.svg | Existing file only, projects_svg never called | 6.298 |

The snake workflow runs Platane/snk at midnight UTC or on dispatch, publishing github-snake.svg and github-snake-dark.svg on output. Streak, activity graph, shields and view count were remote. The project table was Markdown with six links to the same profile. There was no refresh workflow for local graphics.

[Desktop](screenshots/before-dark-830.png) and [phone](screenshots/before-light-375.png) show the **committed** images, not the synthetic numbers produced by the failed request. The harness lays out all local images, including the unused projects graphic in place of the Markdown list. It excludes the external services and GitHub chrome. For a repeat capture, export the seven SVGs from 0b92cbb into preview/baseline/ and run the capture tool with --baseline.

## Findings

- At 375 px the 1280-unit banner renders 13-unit labels at 3.8 px. Several trophy labels are similarly small. The 495 and 335 px cards wrap once inline whitespace is counted. The tall badge leaves large gaps.
- The light banner sits over four dark sections. The scan line crosses text. Faint gradient lettering, small code, multiple filters and delayed reveals compete with the name. The original first frame hides substantial content. A first screenshot with a short viewport even missed below-fold reveals.
- Both PNGs are embedded twice per file. The banner mixes 15 particles, hearts, sparkles, title effects and a full-width scanner. Badge movement starts outside the frame. There is no reduced motion treatment.
- Color literals and repeated frame code span multiple functions. Individual failed searches become zeros and failed language requests silently undercount. A total failure invents percentages, scores and counts. Dynamic values are interpolated without consistent escaping.
- The new design should use measured public aggregates, move content into readable blocks and keep links outside the images. The public Flowboard repository describes a JavaScript MERN stack, unlike the original table. CiteCrawl identifies itself as the website chat project. No public repository named InvyTrack was identified.
