#!/usr/bin/env python3
"""De quem é cada arquivo quando duas IAs trabalham juntas (docs/historico/REGRAS-DUAS-IAS.md).

python3 scripts/registro/donos.py             confere o que mudou nesta cópia
python3 scripts/registro/donos.py a.ts b.ts   confere os arquivos dados
A cópia B é a que tem `.local/porta`. Sai com erro se houver arquivo que é da outra.
"""
import re
import subprocess
import sys
from fnmatch import fnmatch
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent.parent
# A cópia B parou depois do F26 (25/12/2026): o resto passou para a A.
ITENS_B = [24, 25, 26]
ITENS_A = [n for n in range(1, 54) if n not in ITENS_B]

# Só quem está na lista escreve. O que não está em nenhuma é dos dois.
DE_A = [
    "src/desenho/moradores/multidao.ts",
    "src/desenho/moradores/gente-andando.ts",
    "src/desenho/moradores/movimentos.ts",
    "src/desenho/moradores/moradores.ts",
    "src/regras/moradores/moradores.ts",
    "src/configuracao/moradores/moradores-na-tela.ts",
    "src/configuracao/moradores/moradores.ts",
    "src/regras/pedidos/pedidos.ts",
    "src/configuracao/pedidos/pedidos.ts",
    "src/interface/painel/pedidos/seta-do-pedido.ts",
    "src/interface/telas/mapa/mapa-da-cidade.ts",
    "src/interface/estilos/telas/mapa.css",
    "src/desenho/praca/praca-viva.ts",
    "src/desenho/praca/cenas-da-praca.ts",
    "src/configuracao/praca/praca-viva.ts",
    "src/regras/moradores/bichos.ts",
    "src/configuracao/moradores/bichos.ts",
    "src/desenho/moradores/bichos.ts",
    "src/configuracao/pedidos/cartao-do-pedido.ts",
    "src/interface/painel/pedidos/cartao-do-pedido.ts",
    "src/interface/painel/pedidos/retrato.ts",
    "src/desenho/pedidos/marcas-no-mundo.ts",
    "src/configuracao/pedidos/novidades.ts",
    "src/configuracao/feira/fregueses.ts",
    "src/configuracao/parque/visitantes.ts",
    "src/regras/parque/visitantes.ts",
    "src/regras/parque/metas-dos-pedidos.ts",
    "scripts/robo/pedidos-do-parque.ts",
    "src/regras/pedidos/tomates.ts",
    "src/desenho/pedidos/tomates.ts",
    "scripts/robo/pedidos-da-feira.ts",
    "src/regras/feira/fregueses.ts",
    "src/regras/pedidos/novidades.ts",
    "src/regras/pedidos/precos-das-novidades.ts",
    "scripts/robo/primeiros-minutos.ts",
    "src/configuracao/painel/mapa.ts",
    "src/interface/telas/mapa/desenho-do-mapa.ts",
    "src/regras/pedidos/metas-dos-pedidos.ts",
    "testes/robo/pedidos.ts",
    "scripts/robo/pedidos-da-praca.ts",
    "scripts/registro/falta.py",
    "scripts/registro/fechar.sh",
    "scripts/registro/donos.py",
    "scripts/comum/porta.ts",
    "scripts/comum/palco.ts",
    "scripts/provas/prova.ts",
    "scripts/comum/chrome-do-windows.ts",
    "testes/horas/chrome-sem-janela.ts",
    "vite.config.ts",
    "package.json",
    "package-lock.json",
    "CLAUDE.md",
    "docs/historico/GUIA-SEGUNDA-IA.md",
    "docs/historico/REGRAS-DUAS-IAS.md",
    "docs/historico/progresso/relatorios/DECISOES.md",
]
DE_B = [
    "src/desenho/regioes/portoes.ts",
    "src/desenho/feira/barracas.ts",
    "src/desenho/feira/vida-da-feira.ts",
    "src/desenho/parque/vida-do-parque.ts",
    "src/desenho/feira/carrinho.ts",
    "src/desenho/objetos-grandes/objeto-grande.ts",
    "src/desenho/parque/passeio-no-brinquedo.ts",
    "src/regras/feira/carrinho.ts",
    "src/regras/feira/barracas.ts",
    "src/regras/objetos-grandes/objetos-grandes.ts",
    "src/regras/parque/rega.ts",
    "src/regras/parque/brinquedos.ts",
    "src/configuracao/feira/areas-da-feira.ts",
    "src/configuracao/feira/carrinho.ts",
    "src/configuracao/feira/vida-da-feira.ts",
    "src/configuracao/regioes/cenario-do-portao.ts",
    "src/configuracao/parque/areas-do-parque.ts",
    "src/configuracao/parque/vida-do-parque.ts",
    "src/configuracao/parque/rega.ts",
    "src/configuracao/parque/brinquedos.ts",
    "src/configuracao/regioes/mapas/region-market.json",
    "src/configuracao/regioes/mapas/region-park.json",
    "src/som/lugar/carrinho.ts",
    "src/interface/estilos/telas/barraca.css",
    "docs/historico/progresso/relatorios/DECISOES-SEGUNDA.md",
]


def b_terminou():
    texto = (RAIZ / "docs/historico/FALTA.md").read_text(encoding="utf-8")
    marcas = dict((int(n), m) for m, n in re.findall(r"^- \[(.)\] F(\d+) ", texto, re.M))
    return all(marcas.get(n) in ("x", "!") for n in ITENS_B)


def dono(caminho):
    prova = re.match(r"(?:docs/historico/progresso/provas|scripts/provas/itens)/F0*(\d+)", caminho)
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
    eu = "B" if (RAIZ / ".local/porta").is_file() else "A"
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
