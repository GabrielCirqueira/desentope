#!/usr/bin/env python3
"""De quem é cada arquivo quando duas IAs trabalham juntas (docs/REGRAS-DUAS-IAS.md).

python3 scripts/donos.py             confere o que mudou nesta cópia
python3 scripts/donos.py a.ts b.ts   confere os arquivos dados
A cópia B é a que tem `porta.local`. Sai com erro se houver arquivo que é da outra.
"""
import re
import subprocess
import sys
from fnmatch import fnmatch
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
# A cópia B parou depois do F26 (25/12/2026): o resto passou para a A.
ITENS_B = [24, 25, 26]
ITENS_A = [n for n in range(1, 54) if n not in ITENS_B]

# Só quem está na lista escreve. O que não está em nenhuma é dos dois.
DE_A = [
    "src/render/crowd.ts", "src/render/townsfolk.ts", "src/render/person-moves.ts",
    "src/render/residents-view.ts", "src/sim/residents.ts", "src/config/residents*.ts",
    "src/sim/requests.ts", "src/config/requests.ts", "src/ui/hud/request-arrow.ts",
    "src/ui/screens/plaza-map.ts", "src/ui/styles/mapa.css", "src/render/plaza-life.ts",
    "src/render/plaza-scenes.ts", "src/config/plaza-life.ts",
    "src/sim/pets.ts", "src/config/pets.ts", "src/render/pets-view.ts",
    "src/config/request-card.ts", "src/ui/hud/request-card.ts", "src/ui/hud/portrait.ts",
    "src/render/request-marks.ts", "src/config/novelty.ts", "src/config/shoppers.ts", "src/config/visitors.ts", "src/sim/visitors.ts",
    "src/sim/park-goals.ts", "scripts/pedidos-parque.ts", "src/sim/tomatoes.ts", "src/render/request-tomatoes.ts",
    "scripts/pedidos-feira.ts", "src/sim/shoppers.ts", "src/sim/novelty.ts",
    "src/sim/novelty-prices.ts", "scripts/primeiros.ts", "src/config/map-board.ts",
    "src/ui/screens/map-board.ts",
    "src/sim/request-goals.ts", "tests/bot/requests.ts", "scripts/pedidos.ts",
    "scripts/falta.py", "scripts/fechar.sh", "scripts/donos.py", "scripts/porta.ts",
    "scripts/palco.ts", "scripts/prova.ts", "scripts/windows.ts", "tests/soak/cdp.ts",
    "vite.config.ts", "package.json", "package-lock.json", "CLAUDE.md",
    "docs/GUIA-SEGUNDA-IA.md", "docs/REGRAS-DUAS-IAS.md", "docs/progresso/relatorios/DECISOES.md",
]
DE_B = [
    "src/render/portal-view.ts", "src/render/market-*.ts", "src/render/park-life.ts",
    "src/render/cart-view.ts", "src/render/big-object-view.ts", "src/render/toy-ride.ts",
    "src/sim/cart.ts", "src/sim/stalls.ts", "src/sim/big-objects.ts", "src/sim/watering.ts",
    "src/sim/toys.ts", "src/config/market-*.ts", "src/config/park-*.ts",
    "src/config/watering.ts", "src/config/toys.ts", "src/config/layouts/region-*.json",
    "src/audio/cart-sound.ts", "src/ui/styles/stall.css",
    "docs/progresso/relatorios/DECISOES-SEGUNDA.md",
]


def b_terminou():
    texto = (RAIZ / "docs/FALTA.md").read_text(encoding="utf-8")
    marcas = dict((int(n), m) for m, n in re.findall(r"^- \[(.)\] F(\d+) ", texto, re.M))
    return all(marcas.get(n) in ("x", "!") for n in ITENS_B)


def dono(caminho):
    prova = re.match(r"(?:docs/progresso/provas|scripts/provas)/F0*(\d+)", caminho)
    if prova:
        return "B" if int(prova.group(1)) in ITENS_B else "A"
    if any(fnmatch(caminho, p) for p in DE_A):
        return "A"
    if any(fnmatch(caminho, p) for p in DE_B):
        return "B"
    return None


def mudados():
    saida = subprocess.run(["git", "status", "--porcelain", "-uall", "--no-renames"],
                           cwd=RAIZ, capture_output=True, text=True, check=True).stdout
    return [linha[3:].strip('"') for linha in saida.splitlines()]


def principal():
    eu = "B" if (RAIZ / "porta.local").is_file() else "A"
    # Com os itens da B prontos, os arquivos dela ficam livres para a A terminar o jogo.
    if eu == "A" and b_terminou():
        return 0
    ruins = [c for c in (sys.argv[1:] or mudados()) if dono(c) not in (None, eu)]
    if not ruins:
        return 0
    print(f"Você é a cópia {eu}. Estes arquivos são da outra, e não podem ir no seu commit:")
    print("\n".join(f"  {c}" for c in ruins))
    print("Desfaça a sua mudança neles (git restore <arquivo>) ou peça ao dono.")
    return 1


sys.exit(principal())
