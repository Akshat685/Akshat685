"""Draw a layered alpine horizon with seed-stable silhouettes and lake light."""

from random import Random

import config as c
from config import Palette


def ridge(
    points: list[tuple[int, int]], color: str, rng: Random, roughness: float
) -> str:
    """Subdivide a hand-set skyline. Variation falls with the segment length."""

    def segment(x: int, y: float, u: int, v: float) -> str:
        if u - x <= 2:
            return f"L{u} {v:.1f}"
        mid = (x + u) // 2
        level = (y + v) / 2 + rng.uniform(-1, 1) * (u - x) ** 0.65 * roughness
        return segment(x, y, mid, level) + segment(mid, level, u, v)

    line = "".join(segment(*a, *b) for a, b in zip(points, points[1:]))
    return f'<path d="M{points[0][0]} {points[0][1]}{line}V198H0Z" fill="{color}"/>'


def trees(
    x: int, y: int, end: int, rise: float, scale: float, color: str, rng: Random
) -> str:
    """Group a bank of firs into one silhouette."""
    paths = []
    for u in range(x, end, 3):
        h = rng.uniform(3, 15) * scale
        base = y + (u - x) * rise + rng.uniform(0, 2)
        paths.append(f"M{u} {base:.1f}l{h * 0.2:.1f} -{h:.1f} {h * 0.2:.1f} {h:.1f}Z")
    return f'<path d="{"".join(paths)}" fill="{color}"/>'


def panorama(p: Palette) -> str:
    """Twilight on the dark theme, morning on the light theme."""
    rng = Random(685)
    sky, h = p.sky, p.hills
    left = sky[0] if p == c.DARK else sky[1]
    stars = (
        "".join(
            f'<circle cx="{rng.randrange(236, 659)}" cy="{rng.randrange(0, 87)}" '
            f'r="{rng.choice([0.35, 0.5, 0.8])}" fill="{p.sun}" opacity="{rng.uniform(0.25, 0.9):.2f}"/>'
            for _ in range(48)
        )
        if p == c.DARK
        else ""
    )
    scene = f"""<defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="{sky[0]}"/><stop offset=".53" stop-color="{sky[1]}"/>
        <stop offset=".83" stop-color="{sky[2]}"/><stop offset="1" stop-color="{sky[3]}"/>
      </linearGradient>
      <linearGradient id="fade"><stop stop-color="{left}"/>
        <stop offset=".35" stop-color="{left}" stop-opacity=".96"/>
        <stop offset=".53" stop-color="{left}" stop-opacity=".82"/>
        <stop offset=".74" stop-color="{left}" stop-opacity="0"/></linearGradient>
      <radialGradient id="halo">
        <stop stop-color="{p.sun}" stop-opacity=".67"/>
        <stop offset=".36" stop-color="{sky[3]}" stop-opacity=".27"/>
        <stop offset="1" stop-color="{sky[3]}" stop-opacity="0"/></radialGradient>
      <linearGradient id="lake" x2="0" y2="1">
        <stop stop-color="{sky[2]}"/><stop offset="1" stop-color="{h[3]}"/></linearGradient>
      <linearGradient id="snow" x2="0" y2="1">
        <stop stop-color="{p.sun}"/><stop offset="1" stop-color="{sky[2]}" stop-opacity=".22"/></linearGradient>
    </defs>
    <rect width="660" height="150" fill="url(#sky)"/>
    <g class="lift">{stars}</g>
    <circle cx="494" cy="72" r="109" fill="url(#halo)"/>
    <circle cx="494" cy="72" r="26" fill="{p.sun}"/>"""
    layers = [
        [
            (0, 117),
            (324, 101),
            (362, 82),
            (381, 88),
            (402, 78),
            (433, 96),
            (463, 85),
            (483, 101),
            (516, 88),
            (545, 97),
            (594, 67),
            (660, 95),
        ],
        [
            (0, 152),
            (314, 100),
            (355, 112),
            (383, 96),
            (396, 98),
            (429, 66),
            (441, 80),
            (465, 100),
            (474, 98),
            (503, 115),
            (542, 92),
            (605, 70),
            (660, 110),
        ],
        [
            (0, 160),
            (374, 132),
            (429, 105),
            (467, 119),
            (505, 126),
            (535, 100),
            (552, 94),
            (569, 72),
            (580, 76),
            (599, 48),
            (608, 58),
            (615, 54),
            (643, 80),
            (660, 68),
        ],
        [
            (0, 160),
            (371, 103),
            (396, 114),
            (419, 126),
            (443, 128),
            (483, 141),
            (535, 129),
            (571, 113),
            (613, 103),
            (660, 74),
        ],
    ]
    for index, points in enumerate(layers):
        scene += ridge(points, h[index], rng, 0.48)
        if index == 1:
            scene += '<path fill="url(#snow)" d="M399 99l30 -33 -5 15 8 -5 -4 11 14 8 -20 -6 -17 15 11 -16Z"/>'
        if index == 2:
            scene += """<path fill="url(#snow)" d="M550 95l19 -23 8 4 -10 1 -6 12 5 -4 -4 12 -18 8Z
            M576 81l23 -33 -5 15 5 -2 -4 11 -7 2 -10 19 -7 4 11 -21Z
            M609 59l6 -5 8 8 -8 -4 -6 12 -9 8Z"/>
            <path fill="{shade}" opacity=".62" d="M599 48l9 10 3 17 18 15 -13 -4 -13 -18 2 15 -8 -9Z"/>""".format(
                shade=h[3]
            )
    scene += '<rect y="144" width="660" height="54" fill="url(#lake)"/>'
    ripples = []
    for _ in range(84):
        y = rng.randrange(145, 196)
        x = round(rng.gauss(494, 5 + (y - 145) * 0.35), 1)
        ripples.append(f"M{x} {y}h{rng.randrange(2, 19)}")
    scene += f'<path d="{"".join(ripples)}" fill="none" stroke="{p.sun}" stroke-width=".8" opacity=".48" class="water"/>'
    scene += f'<path d="M0 112L343 118Q376 121 407 137T462 152L380 154H0Z M660 96Q615 113 570 138T524 154L660 155Z" fill="{h[4]}"/>'
    scene += trees(553, 151, 664, -0.43, 1, h[4], rng)
    scene += f'<path d="M0 126L345 139Q388 155 402 162T446 172L463 174 418 176 428 177 0 193Z M660 114L601 150Q582 163 561 166L538 170 579 172 566 173 660 178Z" fill="{h[5]}"/>'
    scene += trees(321, 133, 409, 0.38, 1, h[5], rng) + trees(
        580, 163, 664, -0.53, 1.6, h[5], rng
    )
    scene += f"""<defs><path id="pine" d="M0 0l-2 10 1 -1 -3 8 2 -1 -4 10 3 -2 -5 11 5 -3 -6 10 7 -2v6h3v-6l8 2 -6 -11 5 3 -6 -12 4 3 -5 -10 3 2 -3 -8 1 1Z" fill="{h[5]}"/></defs>"""
    for x, y, s in [
        (607, 124, 0.71),
        (621, 93, 1.18),
        (638, 75, 1.46),
        (653, 85, 1.2),
        (379, 126, 0.68),
        (394, 140, 0.52),
    ]:
        scene += f'<use href="#pine" transform="translate({x} {y}) scale({s})"/>'
    return scene + '<rect width="660" height="195" fill="url(#fade)"/>'
