#!/usr/bin/env python3
"""Troca muitos nomes de uma vez e confere cada uso. Faz o mesmo que `nomes.py`, para o projeto inteiro.

python3 scripts/reforma/lote.py listar            escreve docs/reforma/lote.csv: atual;novo;aviso;onde
python3 scripts/reforma/lote.py aplicar           troca tudo pela coluna `novo`; só grava se todo uso
                                                  continuar apontando para a mesma declaração
A coluna `novo` vazia ou igual a `atual` deixa o nome como está.
"""
import csv
import re
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor

from base import DOCS, RAIZ, Servidor, arquivos, ler_ts, nome
from nomes import FORMATO, RESERVADAS, VALIDO, codigos, em_ingles, glossario, todo_o_projeto
from palpite import palpite

LOTE = DOCS / "lote.csv"
SERVIDORES = 8
ONDE = ("src", "testes", "scripts")


def meus():
    return [a for a in arquivos(*ONDE) if "reforma" not in a.parts or "retrato" in a.parts]


def em_paralelo(tarefas, fazer, textos=None):
    """Divide as tarefas entre vários servidores do TypeScript; cada um com os mesmos textos."""
    def fatia(i):
        servidor = Servidor()
        for caminho, texto in (textos or {}).items():
            servidor.trocar(caminho, texto)
        saida = [fazer(servidor, t) for t in tarefas[i::SERVIDORES]]
        servidor.fechar()
        return saida
    with ThreadPoolExecutor(SERVIDORES) as grupo:
        partes = list(grupo.map(fatia, range(SERVIDORES)))
    saida = [None] * len(tarefas)
    for i, parte in enumerate(partes):
        saida[i::SERVIDORES] = parte
    return saida


def usos_de(textos):
    """Todo nome escrito em cada arquivo, menos as palavras da linguagem."""
    return [(a, n, p) for a, t in textos.items() for n, p in ler_ts(t)[0] if n not in RESERVADAS and len(n) > 1]


def definicao(servidor, uso):
    return tuple(servidor.definicoes(uso[0], uso[2]))


def listar():
    palavras, guardados = glossario(), codigos()
    ficam = {x.split()[0] for x in (DOCS / "ficam-em-ingles.txt").read_text(encoding="utf-8").splitlines() if x and x[0] != "#"}
    textos = {a: a.read_text(encoding="utf-8") for a in meus()}
    usos = [u for u in usos_de(textos) if u[1] not in ficam and em_ingles(u[1], palavras)]
    declarados = {}
    for (_, n, _), alvos in zip(usos, em_paralelo(usos, definicao)):
        for alvo, onde in alvos:
            if onde >= 0 and alvo in textos and textos[alvo].startswith(n, onde) and not nome(alvo).startswith(FORMATO):
                declarados[(alvo, onde)] = n
    lista = sorted(declarados.items())
    campos = em_paralelo([k for k, _ in lista], lambda s, k: s.e_campo(*k))
    with open(LOTE, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter=";", lineterminator="\n")
        w.writerow(["atual", "novo", "aviso", "onde"])
        for ((a, p), n), campo in zip(lista, campos):
            aviso = "TEXTO" if campo and n in guardados else ""
            w.writerow([n, "" if aviso else palpite(n, palavras), aviso, f"{nome(a)}:{textos[a].count(chr(10), 0, p) + 1}:{p}"])
    print(f"{len(lista)} nomes declarados, {len(set(declarados.values()))} diferentes")


def trocas_do_nome(servidor, tarefa):
    caminho, posicao, novo = tarefa
    try:
        return servidor.renomear(caminho, posicao, novo)
    except ValueError as erro:
        return str(erro)


def juntar(respostas):
    """As trocas de cada arquivo, sem repetição. Duas trocas diferentes no mesmo lugar é erro."""
    por_arquivo, brigas = {}, []
    for (_, posicao, novo), trocas in respostas:
        for a, lista in trocas.items():
            for comeco, fim, escrito in lista:
                por_arquivo.setdefault(a, {}).setdefault((comeco, fim), set()).add(escrito)
    for a, lugares in por_arquivo.items():
        for lugar, escritos in lugares.items():
            if len(escritos) > 1:
                brigas.append((a, lugar, escritos))
    return por_arquivo, brigas


def escolher(texto, lugar, escritos):
    """`{ money }` recebe duas trocas: o campo (`valor: money`) e a variável (`money: conta`)."""
    velho = texto[lugar[0]:lugar[1]]
    campo = next((e.split(":")[0].strip() for e in escritos if re.fullmatch(rf"[\w$]+: {re.escape(velho)}", e)), None)
    valor = next((e.split(":")[1].strip() for e in escritos if re.fullmatch(rf"{re.escape(velho)}: [\w$]+", e)), None)
    if len(escritos) == 2 and campo and valor:
        return campo if campo == valor else f"{campo}: {valor}"
    return None


def aplicar():
    textos = {a: a.read_text(encoding="utf-8") for a in meus()}
    tarefas, ruins = [], []
    with open(LOTE, encoding="utf-8") as f:
        for x in csv.DictReader(f, delimiter=";"):
            novo = x["novo"].strip().lstrip("!")
            if not novo or novo == x["atual"] or (x["aviso"] and not x["novo"].startswith("!")):
                continue
            caminho, _, posicao = x["onde"].rsplit(":", 2)
            limpo = unicodedata.normalize("NFD", novo).encode("ascii", "ignore").decode()
            if limpo != novo or not VALIDO.match(novo) or novo in RESERVADAS:
                ruins.append(f"{x['atual']}: '{novo}' não serve")
            elif not textos[RAIZ / caminho].startswith(x["atual"], int(posicao)):
                ruins.append(f"{x['atual']}: não está mais em {x['onde']}")
            else:
                tarefas.append((RAIZ / caminho, int(posicao), novo))
    if ruins:
        sys.exit("Nada foi trocado:\n  " + "\n  ".join(ruins[:60]))
    respostas = em_paralelo(tarefas, trocas_do_nome)
    recusas = [f"{nome(t[0])}:{t[1]} {t[2]}: {r}" for t, r in zip(tarefas, respostas) if isinstance(r, str)]
    por_arquivo, brigas = juntar([(t, r) for t, r in zip(tarefas, respostas) if not isinstance(r, str)])
    for a, lugar, escritos in brigas:
        junto = escolher(textos[a], lugar, escritos)
        if junto:
            por_arquivo[a][lugar] = {junto}
        else:
            recusas.append(f"{nome(a)}:{textos[a].count(chr(10), 0, lugar[0]) + 1} {textos[a][lugar[0]:lugar[1]]} viraria {sorted(escritos)}")
    if recusas:
        sys.exit(f"Nada foi trocado ({len(recusas)}):\n  " + "\n  ".join(recusas[:60]))
    novos, mudas = {}, {}
    for a, lugares in por_arquivo.items():
        lista = sorted((c, f, next(iter(e))) for (c, f), e in lugares.items())
        saida, fim = [], 0
        for c, f, e in lista:
            saida += [textos[a][fim:c], e]
            fim = f
        novos[a], mudas[a] = "".join(saida) + textos[a][fim:], lista
    erradas = conferir(textos, novos, mudas)
    if erradas:
        sys.exit(f"Nada foi trocado: {len(erradas)} usos passariam a apontar para outro lugar:\n  " + "\n  ".join(erradas[:80]))
    for a, t in novos.items():
        a.write_text(t, encoding="utf-8")
    print(f"{len(tarefas)} nomes trocados em {len(novos)} arquivos, com todos os usos conferidos")


def conferir(textos, novos, mudas):
    """Cada uso de cada nome tem de apontar, depois, para a mesma declaração de antes."""
    usos = usos_de(textos)
    antes = em_paralelo(usos, definicao)

    def lugar_novo(a, p):
        soma = 0
        for c, f, e in mudas.get(a, []):
            if c < p:
                soma += len(e) - (f - c)
            elif c == p and ": " in e:
                return p + soma + e.index(": ") + 2
        return p + soma

    depois_usos = [(a, n, lugar_novo(a, p)) for a, n, p in usos]
    depois = em_paralelo(depois_usos, definicao, novos)
    erradas = []
    for (a, n, p), x, y in zip(usos, antes, depois):
        quer = {(d, q if q < 0 else None) for d, q in x} and {(d, -1 if q < 0 else inicio(d, q, mudas)) for d, q in x}
        tem = {(d, -1 if q < 0 else q) for d, q in y}
        if quer != tem and not mesma_linha(quer, tem, novos, textos):
            erradas.append(f"{nome(a)}:{textos[a].count(chr(10), 0, p) + 1} {n}")
    return erradas


def inicio(a, p, mudas):
    return p + sum(len(e) - (f - c) for c, f, e in mudas.get(a, []) if c < p)


def mesma_linha(quer, tem, novos, textos):
    """`{ campo: valor }` nascido de `{ nome }`: a declaração é a mesma, alguns caracteres adiante."""
    def linhas(lugares):
        return {(d, (novos.get(d) or textos.get(d, "")).count("\n", 0, q) if q >= 0 else -1) for d, q in lugares}
    return linhas(quer) == linhas(tem)


if __name__ == "__main__":
    acao = sys.argv[1] if len(sys.argv) > 1 else ""
    if acao not in ("listar", "aplicar"):
        sys.exit(__doc__)
    voltar = todo_o_projeto()
    try:
        listar() if acao == "listar" else aplicar()
    finally:
        voltar()
