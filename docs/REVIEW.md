# Profile review · Local main

Open [the interactive preview](../preview/index.html) for the current design. The project cards now lead with what each application does. A short illustrated header introduces the developer. The toolkit, GitHub activity and contact information follow the work. Expand the developer profile for the portrait and code, or the contribution history for milestones and the snake.

## Rendered checks

| README width | Dark | Light |
|---|---|---|
| 375 px | [Phone](screenshots/readme-dark-375.png) | [Phone](screenshots/readme-light-375.png) |
| 768 px | [Tablet](screenshots/readme-dark-768.png) | [Tablet](screenshots/readme-light-768.png) |
| 830 px | [Desktop](screenshots/readme-dark-830.png) | [Desktop](screenshots/readme-light-830.png) |

[Both sections expanded at 846 px](screenshots/expanded-dark-846.png) · [Reduced motion in dark](screenshots/reduced-dark-375.png) · [Reduced motion in light](screenshots/reduced-light-375.png)

- Tested in Chrome 159 with Playwright at 320, 375, 768, 830 and 846 px. Both themes loaded all 14 local images with no horizontal overflow. Project cards stacked on narrow screens and filled two columns at 768 px and above. The first review revealed excessive tablet whitespace and a stray underline after linked cards. The final captures include the fixes.
- Tested preview theme and width changes and both disclosure controls. The rendered screenshots use the real README markup with local image paths. The local page omits the remote view counter and links to the snake so opening it does not issue external image requests.
- Checked the paused title sequence at [0 seconds](screenshots/role-0.png), [7 seconds](screenshots/role-7.png), [13 seconds](screenshots/role-13.png) and at the 18-second loop boundary. The reduced-motion banner stayed pixel-identical over seven seconds.
- The Python checks validate generated files, accessibility labels, typography, XML, image sources, project URLs, palette contrast and fallback behavior. Minimum contrast for the tested foreground tokens against flat backgrounds was 7.43:1 in dark and 4.92:1 in light. The SVGs total 273,756 bytes for both themes.
- The local review uses the committed public snapshots. The five linked repositories have verified slugs. Invy Track remains unlinked. No new release, remote workflow run, live GitHub rendering or external counter check was part of this review.

The [initial audit](AUDIT.md) and [first design exploration](DIRECTION.md) document the earlier iterations. See [developer instructions](DEVELOPING.md) to regenerate and retest.
