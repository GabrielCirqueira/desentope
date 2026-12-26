#!/usr/bin/env python3
"""Diz o que ainda está desarrumado.

python3 scripts/arrumacao/medir.py                    resumo do projeto inteiro
python3 scripts/arrumacao/medir.py src/regras/lodo    só estas pastas, com a lista do que falta
python3 scripts/arrumacao/medir.py --circulos         dependências em círculo
python3 scripts/arrumacao/medir.py --todos            tudo, com a lista: é o `npm run arrumado`
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from base import CAMADAS, RAIZ, arquivos, nome
from mover import IMPORTACAO

LINHAS, LINHAS_TABELA, LINHAS_CSS, FUNCAO, POR_PASTA = 200, 400, 250, 50, 12
# Campos em inglês que podem ser código guardado: não reprovam, mas alguém tem de olhar.
PRESOS = []
# Roteiros de conferência antigos e textos do jogo: valem outras regras.
LIVRES = ("scripts/provas", "scripts/arquivo", "scripts/reforma", "src/textos/pt-BR")


def livre(caminho):
    return nome(caminho).startswith(LIVRES)


def grandes(bases):
    for a in arquivos(*bases, tipos=(".ts", ".css")):
        texto = a.read_text(encoding="utf-8")
        total = texto.count("\n")
        tabela = a.suffix == ".ts" and not re.search(r"\bfunction\b|=>", texto)
        limite = LINHAS_CSS if a.suffix == ".css" else LINHAS_TABELA if tabela else LINHAS
        if total > limite and not livre(a):
            yield f"{nome(a)}: {total} linhas (até {limite})"


def funcoes(bases):
    """O próprio Biome mede as funções, com uma configuração de passagem."""
    alvos = [nome(a) for a in arquivos(*bases) if not livre(a)]
    if not alvos:
        return
    regra = {"level": "error", "options": {"maxLines": FUNCAO, "skipBlankLines": True}}
    ajuste = {"root": True, "vcs": {"enabled": False}, "linter": {"rules": {"preset": "none", "complexity": {
        "noExcessiveLinesPerFunction": regra}}}, "formatter": {"enabled": False}, "assist": {"enabled": False}}
    with tempfile.TemporaryDirectory() as pasta:
        (Path(pasta) / "biome.json").write_text(json.dumps(ajuste), encoding="utf-8")
        for i in range(0, len(alvos), 200):
            r = subprocess.run(["node_modules/.bin/biome", "lint", f"--config-path={pasta}", "--reporter=json",
                                "--max-diagnostics=none", *alvos[i:i + 200]], cwd=RAIZ, capture_output=True, text=True)
            if not r.stdout.strip().startswith("{"):
                raise SystemExit("O Biome não respondeu:\n" + r.stderr[-800:])
            for d in json.loads(r.stdout[:r.stdout.rindex("}") + 1])["diagnostics"]:
                onde = d["location"]
                achado = re.search(r"\((\d+)\)|(\d+) lines", json.dumps(d))
                yield f"{onde['path']}:{onde.get('start', {}).get('line', '?')}: função com mais de {FUNCAO} linhas" + (
                    f" ({achado[1] or achado[2]})" if achado else "")


def pastas_cheias(bases):
    contagem = {}
    for a in arquivos(*bases, tipos=(".ts", ".css", ".py", ".json", ".cjs")):
        if not livre(a):
            contagem.setdefault(nome(a.parent), []).append(a)
    return (f"{p}: {len(x)} arquivos soltos (até {POR_PASTA})" for p, x in sorted(contagem.items()) if len(x) > POR_PASTA)


def sem_explicacao(bases):
    for a in arquivos(*bases):
        if not livre(a) and not a.read_text(encoding="utf-8").lstrip().startswith(("//", "/*")):
            yield f"{nome(a)}: não diz para que serve na primeira linha"


def relativas(bases):
    for a in arquivos(*bases):
        if nome(a).startswith("src/") and nome(a).count("/") > 1:
            for m in IMPORTACAO.finditer(a.read_text(encoding="utf-8")):
                if m[3].startswith(".") and not re.search(r"\.(json|css|bin|webp|png|svg)|\?", m[3]):
                    yield f"{nome(a)}: importa {m[3]} (use #camada/...)"


def em_ingles(bases):
    import nomes
    # Só lê: cada pasta tem o próprio tsconfig.json, e nada precisa ser trocado no disco.
    linhas, _ = nomes.levantar([nome(a) for a in arquivos(*bases) if not livre(a)])
    PRESOS[:] = [f"{x['onde']}: {x['atual']}" for x in linhas if x["aviso"]]
    return (f"{x['onde']}: {x['atual']}" for x in linhas if not x["aviso"])


def circulos():
    """Grupos de arquivos que dependem uns dos outros (importação só de tipo não conta)."""
    grafo = {}
    for a in arquivos("src"):
        texto, liga = a.read_text(encoding="utf-8"), set()
        for m in re.finditer(r"""^\s*(?:import|export)\s+(?!type\b)([^;'"]*?)\bfrom\s*['"](#[^'"]+)['"]""", texto, re.M):
            nomes_ = re.search(r"\{([^}]*)\}", m[1])
            if nomes_ and re.fullmatch(r"\s*\w*,?\s*", m[1].replace(nomes_[0], "")) and all(
                    x.strip().startswith("type ") for x in nomes_[1].split(",") if x.strip()):
                continue
            liga.add(f"src/{m[2][1:]}.ts")
        grafo[nome(a)] = liga
    ordem, baixo, pilha, grupos, conta = {}, {}, [], [], [0]
    sys.setrecursionlimit(5000)

    def visitar(v):
        ordem[v] = baixo[v] = conta[0]
        conta[0] += 1
        pilha.append(v)
        for w in grafo.get(v, ()):
            if w not in grafo:
                continue
            if w not in ordem:
                visitar(w)
                baixo[v] = min(baixo[v], baixo[w])
            elif w in pilha:
                baixo[v] = min(baixo[v], ordem[w])
        if baixo[v] == ordem[v]:
            corte = pilha.index(v)
            if len(pilha) - corte > 1:
                grupos.append(sorted(pilha[corte:]))
            del pilha[corte:]
    for v in grafo:
        if v not in ordem:
            visitar(v)
    return [f"{len(g)} arquivos em círculo: " + ", ".join(g) for g in grupos]


PROVAS = (("arquivos grandes", grandes), ("funções grandes", funcoes), ("pastas cheias", pastas_cheias),
          ("arquivos sem explicação", sem_explicacao), ("importações relativas", relativas), ("nomes em inglês", em_ingles))


def medir(bases):
    return {titulo: list(prova(bases)) for titulo, prova in PROVAS}


def principal():
    bases = [a for a in sys.argv[1:] if not a.startswith("--")]
    if "--circulos" in sys.argv:
        achados = circulos()
        print("\n".join(achados) or "Nenhum círculo.")
        sys.exit(1 if achados else 0)
    com_lista = bool(bases) or "--todos" in sys.argv
    resultado = medir(bases or ["src", "testes", "scripts"])
    resultado["círculos no projeto"] = circulos()
    for titulo, achados in resultado.items():
        print(f"{len(achados):5}  {titulo}")
        if com_lista:
            print("".join(f"         {x}\n" for x in achados), end="")
    print(f"{len(PRESOS):5}  campos em inglês que são código guardado (não reprovam: docs/arquitetura/codigos-em-ingles.md)")
    if bases:
        print("".join(f"         {x}\n" for x in PRESOS), end="")
    sys.exit(1 if any(resultado.values()) else 0)


if __name__ == "__main__":
    principal()
