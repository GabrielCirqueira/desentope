#!/usr/bin/env python3
"""Muda arquivos de pasta e acerta todas as importações.

python3 scripts/arrumacao/mover.py src/config        mostra o que faria
python3 scripts/arrumacao/mover.py src/config --ja   faz

O caminho novo de cada arquivo está em scripts/arrumacao/mapa.csv (antes;depois). Dentro de `src/`, toda importação passa a usar
o atalho da camada (`#regras/lodo/lodo`): assim, mudar um arquivo de lugar não quebra o vizinho.
"""
import csv
import json
import os
import re
import subprocess
import sys

from base import CAMADAS, FORA, LISTAS, RAIZ, arquivos, nome

IMPORTACAO = re.compile(
    r"""(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\bnew\s+URL\(\s*|\bglob(?:<[^>]*>)?\(\s*|@import\s+(?:url\()?\s*)(['"])([^'"\n]+)\2""")
TERMINACOES = ("", ".ts", ".json", ".css", "/index.ts")
TEXTO_VIVO = ("Makefile", "package.json", "biome.json", "tsconfig.json", "tsconfig.node.json", "vite.config.ts",
              "index.html", "CLAUDE.md", "README.md", ".gitignore")
HISTORICO = ("docs/progresso", "docs/historico", "docs/roadmaps", "docs/importados", "docs/reforma", "scripts/arrumacao", "art/", "arte/")


def ler_mapa(prefixos):
    with open(LISTAS / "mapa.csv", encoding="utf-8") as f:
        linhas = list(csv.DictReader(f, delimiter=";"))
    return {x["antes"]: x["depois"] for x in linhas
            if any(x["antes"] == p or x["antes"].startswith(p.rstrip("/") + "/") for p in prefixos)}


def achar(pedido, de, existe):
    """O arquivo do projeto que `pedido`, escrito em `de` (caminho antigo), quer dizer."""
    if pedido.startswith("#"):
        base = "src/" + pedido[1:]
    elif pedido.startswith("."):
        base = os.path.normpath(os.path.join(os.path.dirname(de), pedido)).replace(os.sep, "/")
    elif pedido.startswith("/src/"):
        base = pedido[1:]
    else:
        return None
    return next((base + t for t in TERMINACOES if base + t in existe), None)


def escrever(alvo, para, pedido):
    """Como `para` (caminho novo) importa `alvo` (caminho novo)."""
    pedaco = alvo.split("/")
    if alvo.endswith(".ts") and pedaco[0] == "src" and len(pedaco) > 2 and pedaco[1] in CAMADAS and "?" not in pedido:
        return "#" + "/".join(pedaco[1:])[:-3]
    if pedido.startswith("/src/"):
        return "/" + alvo
    volta = os.path.relpath(alvo, os.path.dirname(para) or ".").replace(os.sep, "/")
    volta = volta if volta.startswith(".") else "./" + volta
    return volta if pedido.endswith((".ts", ".json", ".css")) else re.sub(r"\.ts$", "", volta)


def ligar_atalhos():
    """Os atalhos `#camada/` no package.json: o Node, o Vite e o TypeScript leem daqui."""
    caminho = RAIZ / "package.json"
    pacote = json.loads(caminho.read_text(encoding="utf-8"))
    atalhos = {f"#{c}/*": f"./src/{c}/*.ts" for c in CAMADAS}
    if pacote.get("imports") != atalhos:
        pacote["imports"] = atalhos
        caminho.write_text(json.dumps(pacote, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def principal():
    prefixos = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not prefixos:
        sys.exit(__doc__)
    valendo = "--ja" in sys.argv
    codigo = [a for a in arquivos("src", "scripts", "tests", "testes", "desktop", tipos=(".ts", ".css", ".cjs", ".mjs", ".js"))
              if "reforma" not in a.parts] + [RAIZ / x for x in ("vite.config.ts",) if (RAIZ / x).exists()]
    existe = {nome(a) for a in arquivos("src", "scripts", "tests", "testes", tipos=(".ts", ".css", ".json", ".py", ".sh", ".md", ".grit"))}
    mapa = {a: d for a, d in ler_mapa(prefixos).items() if a in existe}
    sem_dono = sorted(e for e in existe if any(e.startswith(p.rstrip("/") + "/") for p in prefixos)
                      and e not in mapa and "/reforma/" not in e and e not in {d for d in mapa.values()})
    chocam = [d for a, d in mapa.items() if (RAIZ / d).exists() and d not in mapa]
    if chocam:
        sys.exit("Já existe arquivo no destino:\n  " + "\n  ".join(chocam))
    trocas, soltos = {}, []
    for arquivo in codigo:
        antigo = nome(arquivo)
        novo = mapa.get(antigo, antigo)
        texto = arquivo.read_text(encoding="utf-8")

        def acertar(m, antigo=antigo, novo=novo):
            alvo = achar(m[3], antigo, existe)
            if alvo is None:
                if m[3].startswith("."):
                    soltos.append(f"{antigo}: {m[3]}")
                return m[0]
            depois = mapa.get(alvo, alvo)
            if depois == alvo and novo == antigo:
                return m[0]
            return f"{m[1]}{m[2]}{escrever(depois, novo, m[3])}{m[2]}"

        refeito = IMPORTACAO.sub(acertar, texto)
        if refeito != texto:
            trocas[arquivo] = refeito
    vivos = [RAIZ / x for x in TEXTO_VIVO] + codigo + [
        a for a in arquivos("docs", tipos=(".md",)) if not nome(a).startswith(HISTORICO)]
    if mapa:
        # Do mais comprido para o mais curto: `src/a/b.ts` antes de `src/a/b`.
        citado = re.compile(r"(?<![\w-])(?<!\w/)(?<!\w\.)(" + "|".join(re.escape(a) for a in sorted(mapa, key=len, reverse=True)) + r")(?![\w-])")
        for arquivo in vivos:
            if arquivo.is_file() and "reforma" not in arquivo.relative_to(RAIZ).parts:
                texto = trocas.get(arquivo) or arquivo.read_text(encoding="utf-8")
                refeito = citado.sub(lambda m: mapa[m[1]], texto)
                if refeito != texto:
                    trocas[arquivo] = refeito
    print(f"{len(mapa)} arquivos mudam de lugar; {len(trocas)} têm caminhos acertados.")
    if sem_dono:
        print("Sem destino no mapa.csv (decida e acrescente a linha):\n  " + "\n  ".join(sem_dono))
    if soltos:
        print("Importação que não achei:\n  " + "\n  ".join(sorted(set(soltos))))
    if not valendo:
        return print("Nada foi mudado. Repita com --ja.")
    for arquivo, texto in trocas.items():
        arquivo.write_text(texto, encoding="utf-8")
    for antes, depois in mapa.items():
        (RAIZ / depois).parent.mkdir(parents=True, exist_ok=True)
        feito = subprocess.run(["git", "mv", antes, depois], cwd=RAIZ, capture_output=True)
        if feito.returncode:  # fora do git
            (RAIZ / antes).rename(RAIZ / depois)
    for p in prefixos:
        for pasta in sorted((x for x in (RAIZ / p).rglob("*") if x.is_dir()), reverse=True) + [RAIZ / p]:
            if pasta.is_dir() and not any(pasta.iterdir()):
                pasta.rmdir()
    ligar_atalhos()
    velhas = sorted({os.path.dirname(a) for a in mapa} - {os.path.dirname(d) for d in mapa.values()})
    if velhas:
        citam = re.compile(r"(?<![\w./-])(" + "|".join(re.escape(v) for v in velhas) + r")(?![\w-])")
        restos = [f"{nome(v) if v.is_relative_to(RAIZ) else v}:{i}: {linha.strip()[:110]}" for v in sorted({mapa.get(nome(x), nome(x)) for x in vivos if x.is_relative_to(RAIZ)})
                  for v in [RAIZ / v] if v.is_file() and "reforma" not in v.relative_to(RAIZ).parts
                  for i, linha in enumerate(v.read_text(encoding="utf-8").split("\n"), 1) if citam.search(linha)]
        if restos:
            print("Ainda citam a pasta antiga (acerte à mão):\n  " + "\n  ".join(restos))
    print("Pronto. Agora: npm run fix && npm run check")


if __name__ == "__main__":
    principal()
