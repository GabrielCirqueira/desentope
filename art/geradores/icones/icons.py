"""Os ícones da interface, em SVG: formas cheias e contorno grosso, legíveis em 32 pixels.

Uso: python3 art/geradores/icones/icons.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parents[3] / "public" / "icons"
INK, YELLOW, ORANGE, RED = "#23262b", "#f5b52e", "#f2652b", "#d8413a"
GREEN, BLUE, BROWN, GRAY, WHITE = "#5cab4a", "#3d9bd6", "#a8703f", "#b9c0c9", "#ffffff"


def path(d, fill, width=2):
    return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{width}"/>'


def circle(x, y, r, fill):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{INK}" stroke-width="2"/>'


def rect(x, y, w, h, fill, r=2):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" '
            f'stroke="{INK}" stroke-width="2"/>')


def bar(d, color, width):
    """Cabo ou haste: traço grosso com contorno."""
    line = '<path d="{}" fill="none" stroke="{}" stroke-width="{}" stroke-linecap="round"/>'
    return line.format(d, INK, width + 3) + line.format(d, color, width)


HAND = "M10 29V19l-5-5c-1-3 2-4 4-2l3 3V5c0-3 4-3 4 0v8-10c0-3 4-3 4 0v10-8c0-3 4-3 4 0v10-5c0-3 4-3 4 0v11c0 6-4 9-9 9z"
STAR = "M16 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"
BAG = "M9 11c0-3 3-4 5-4l-2-4h8l-2 4c2 0 5 1 5 4 3 3 5 8 5 12 0 4-4 6-12 6S4 27 4 23c0-4 2-9 5-12z"

ICONS = {
    # Melhorias
    "upgrade-strength": bar("M8 16h16", GRAY, 5) + rect(3, 5, 8, 22, RED) + rect(21, 5, 8, 22, RED),
    "upgrade-speed": path("M18 2 6 18h8l-2 12 14-18h-8z", YELLOW),
    "upgrade-backpack": path("M11 8V6a5 5 0 0 1 10 0v2c4 2 6 5 6 9v10q0 3-3 3H8q-3 0-3-3V17c0-4 2-7 6-9z", ORANGE) + rect(10, 18, 12, 8, YELLOW),
    "upgrade-price": circle(16, 16, 13, YELLOW) + bar("M20 11q-8-3-8 2t8 5q0 6-9 3M16 6v20", INK, 1),
    "upgrade-reach": circle(16, 16, 13, BLUE) + circle(16, 16, 8, WHITE) + circle(16, 16, 3, BLUE) + bar("M16 2v6M16 24v6M2 16h6M24 16h6", INK, 2),
    "upgrade-boots": path("M10 3h9v14l8 4q3 2 3 6v2H8V17z", BROWN) + rect(8, 26, 22, 4, GRAY, 1),
    # Ferramentas
    "tool-hand": path(HAND, YELLOW),
    "tool-shovel": bar("M26 5 14 17", BROWN, 3) + path("M10 14l8 8-6 8q-8 0-9-9z", GRAY) + bar("M22 3l7 7", RED, 3),
    "tool-hook": bar("M27 4 13 18", BROWN, 3) + bar("M13 18q-10 2-9 10M13 18q0 9-3 11M13 18q-8-4-11 1", GRAY, 2),
    "tool-hose": path("M2 20h10l6-8 6 2-3 8-8 6H2z", ORANGE) + bar("M26 10l4-6M27 15l4-1", BLUE, 2),
    "tool-suction": path("M3 24 17 10l7 7-14 12z", INK) + circle(23, 9, 7, YELLOW),
    # Camadas
    "layer-leaves": path("M4 28C2 12 14 3 29 4c1 15-9 27-25 24z", GREEN) + bar("M4 28 20 13", INK, 1),
    "layer-bags": path(BAG, GRAY),
    "layer-bottles": path("M13 2h6v6q5 3 5 9v11q0 2-2 2H10q-2 0-2-2V17q0-6 5-9z", BLUE) + rect(8, 18, 16, 6, WHITE, 0),
    "layer-mud": path("M3 24q0-6 7-7 1-8 8-8 6 1 6 8 6 1 5 8-1 5-13 5T3 24z", BROWN),
    "layer-wood": path("M3 9 27 4l2 7-24 5zM4 21l24-4 1 8-24 4z", BROWN),
    "layer-tires": circle(16, 16, 14, "#4a4f58") + circle(16, 16, 6, GRAY),
    "layer-metal": path("M13 2h6l1 4 4 2 4-2 3 5-3 3v4l3 3-3 5-4-2-4 2-1 4h-6l-1-4-4-2-4 2-3-5 3-3v-4l-3-3 3-5 4 2 4-2z", GRAY) + circle(16, 16, 4, INK),
    "layer-concrete": path("M3 12 14 4l15 6v12l-11 8-15-6z", GRAY) + bar("M3 12l14 6 12-8M17 18v12", INK, 1),
    # Interface
    "ui-money": circle(16, 16, 14, YELLOW) + bar("M20 11q-8-3-8 2t8 5q0 6-9 3M16 6v20", INK, 1),
    "ui-backpack": path("M11 8V6a5 5 0 0 1 10 0v2c4 2 6 5 6 9v10q0 3-3 3H8q-3 0-3-3V17c0-4 2-7 6-9z", ORANGE) + rect(10, 18, 12, 8, YELLOW),
    "ui-lock": bar("M10 15v-4a6 6 0 0 1 12 0v4", GRAY, 3) + rect(6, 14, 20, 16, YELLOW, 3),
    "ui-gear": path("M13 2h6l1 4 4 2 4-2 3 5-3 3v4l3 3-3 5-4-2-4 2-1 4h-6l-1-4-4-2-4 2-3-5 3-3v-4l-3-3 3-5 4 2 4-2z", WHITE) + circle(16, 16, 5, INK),
    "ui-sound": path("M3 11h6l9-8v26l-9-8H3z", WHITE) + bar("M23 10q5 6 0 12", WHITE, 2),
    "ui-exit": path("M4 3h16v8h-5V8H9v16h6v-3h5v8H4z", WHITE) + path("M13 13h9V8l9 8-9 8v-5h-9z", ORANGE),
    "ui-check": path("M2 17l6-6 6 6L25 5l5 6-16 17z", GREEN),
    # Miras
    "cross-none": circle(16, 16, 5, WHITE),
    "cross-pull": path(HAND, WHITE),
    "cross-full": path("M11 8V6a5 5 0 0 1 10 0v2c4 2 6 5 6 9v10q0 3-3 3H8q-3 0-3-3V17c0-4 2-7 6-9z", RED) + rect(10, 18, 12, 8, WHITE),
    # Só das conquistas
    "trash": rect(7, 9, 18, 21, GREEN) + rect(4, 5, 24, 5, GREEN) + bar("M12 14v11M20 14v11M13 3h6", INK, 1),
    "star": path(STAR, YELLOW),
    "upgrade": path("M16 2 29 16h-7v14H10V16H3z", ORANGE),
    "clock": circle(16, 16, 14, WHITE) + bar("M16 8v8l6 4", INK, 2),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, body in ICONS.items():
        svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" '
               f'stroke-linejoin="round">{body}</svg>\n')
        (OUT / f"{name}.svg").write_text(svg)
    print(f"{len(ICONS)} ícones")


if __name__ == "__main__":
    main()
