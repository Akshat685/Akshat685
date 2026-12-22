# Editing Akshat’s profile

## Generate and preview

Run these commands in PowerShell at the repository root. Python 3.11 or later is sufficient. There is no package installation or frontend build for the profile.

```powershell
git switch main
python generate_profile.py
python -m unittest discover -s tests -v
Start-Process .\preview\index.html
```

For an offline render, run `python generate_profile.py --offline`. Open [the local preview](../preview/index.html) to see unpublished artwork. The README image links point to GitHub and can still show published work until the next push. The preview lets you switch themes, choose desktop, tablet or phone widths and expand both detail sections. Append `?w=375&theme=light` to the local page URL for a clean capture without the controls. See [rendered README captures](REVIEW.md).

## What to edit

| File | Purpose |
|---|---|
| [config.py](../config.py) | USER, NAME, TITLES, BIO, STATUS, contact links, SKILLS, PROJECTS, CODE, LABELS, palette, typography, dimensions and motion timings |
| [artwork.py](../artwork.py) | Shared SVG frame, text, layers, technical marks, layout, data cards and animations |
| [landscape.py](../landscape.py) | Banner art, skyline, trees and reflected light |
| [preview/template.html](../preview/template.html) | Local review controls and GitHub-like typography |
| [profile_readme.py](../profile_readme.py) | Section order, picture markup, social links, external counter and snake color settings |
| [github_data.py](../github_data.py) | Public-only queries, calendar parsing, validation and independent caches |
| [generate_profile.py](../generate_profile.py) | CLI, XML checks and output writing |

**The generator rewrites README.md, preview/index.html and 28 local SVGs.** Edit the sources, then regenerate. Set the two accent colors in DARK and LIGHT, run the tests for contrast and inspect the palette in the preview. The snake reads the same settings on its next run. The developer card embeds char_face_b64.txt once per theme. The original full character, PNG and guide remain in the repo.

The header uses a single line for the name and rotates three roles. Project cards have a name, a two-line description, a technology line and a project-specific drawing. A verified slug makes the card clickable. Invy Track has no confirmed public slug. The activity area shows key counts and a 30-day histogram. Developer details and milestones are expandable. Every generated SVG has a content-versioned URL for reliable refreshes.

## Data and motion

- The default run fetches GitHub public activity. A local token is optional. If present, GITHUB_TOKEN or GH_TOKEN is read from the process environment for api.github.com. No .env file is required. Do not paste a token into a file, command history or issue.
- public-stats.json contains counts and language bytes. Commits use GitHub’s public author search. PRs and issues count public items authored by the account. Repository stars include owned public forks. Language percentages use all bytes across owned public non-forks, with only the five largest shown. Custom milestones mark the highest configured threshold reached, independent of any GitHub award program.
- public-calendar.json contains the last public calendar date, 30 daily counts, the 365-day sum and streak lengths. The current streak ends on the final calendar day. A zero that day breaks the streak. The best streak is limited to this 365-day window. Public calendar contributions and commit search cover different activity and periods.
- Either source can return live, cached or unavailable. An incomplete response, timeout, changed calendar markup or rate limit leaves its previous cache intact. A missing or invalid cache with no network gives an empty state. Check the two CLI status lines when diagnosing a stale profile.
- The hero types the configured roles in an 18-second SMIL loop. The water shifts four units over 16 seconds. Stars and the code cursor change opacity over nine seconds. Language bars draw once over 650 ms with a 60 ms stagger. Reduced motion disables the CSS loops and substitutes a static role. The brief SMIL bar draws can still run. All text is present without animation.

## Optional browser QA

The generated profile and Python tests have zero third-party runtime dependencies. The optional screenshot scripts use Node with Playwright 1.62.1, Chrome and, for check.cjs, Marked 17.0.5. Use an environment that already provides those modules. In this Windows workspace the bundled modules can be selected as follows.

```powershell
$env:NODE_PATH = "$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
node preview/capture.cjs
node preview/check.cjs
```

These commands replace the review screenshots. The capture tool accepts ENGINE set to firefox or webkit when their Playwright binaries are installed. To repeat the baseline, export the seven original SVGs to the ignored preview/baseline directory, then run the baseline mode.

```powershell
python -c "import pathlib,subprocess; d=pathlib.Path('preview/baseline'); d.mkdir(exist_ok=True); names=subprocess.check_output(['git','ls-tree','--name-only','0b92cbb'],text=True).splitlines(); [(d/f).write_bytes(subprocess.check_output(['git','show','0b92cbb:'+f])) for f in names if f.endswith('.svg')]"
node preview/capture.cjs --baseline
```

## Publish when ready

The redesign is on local main. Review the diff before publishing.

```powershell
git switch main
git status --short --branch
git diff --stat origin/main...HEAD
git push origin main
```

The profile reads the default branch. If the remote has advanced, incorporate those changes and retest before pushing.

After publishing, use **Actions → Refresh profile artwork → Run workflow** on the default branch for an immediate refresh. The same workflow runs at 01:17 UTC, validates generated files and commits only when the staged outputs differ. GitHub Actions needs contents write access and a branch rule allowing that commit. A protected branch may reject it. The separate **Generate Snake Animation** workflow runs at 00:00 UTC or on manual dispatch and publishes the two snake SVGs to output. Neither workflow triggers on pushes. No personal access token is required.
