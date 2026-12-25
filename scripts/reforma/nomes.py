#!/usr/bin/env python3
"""Passa os nomes do código para português, com o próprio TypeScript trocando cada uso.

python3 scripts/reforma/nomes.py listar src/regras/lodo     escreve docs/reforma/nomes.csv com os nomes em inglês
python3 scripts/reforma/nomes.py aplicar                    troca pelos da coluna `novo` e confere
python3 scripts/reforma/nomes.py contar [pasta...]          quantos nomes em inglês ainda há

Na lista, a coluna `novo` vem com um palpite pelo glossário: leia e corrija, porque a ordem das palavras muda.
Deixe `novo` vazio para não mexer. Aviso TEXTO: é um campo, e o mesmo nome aparece entre aspas ou num .json; pode ser
um código que vai para o arquivo salvo ou para um caminho; só troca se `novo` começar com `!`.
"""
import csv
import re
import sys
import unicodedata

from base import DOCS, RAIZ, Servidor, arquivos, ler_ts, nome, partes

# O formato do arquivo salvo fica em inglês. Quando ele existir (item R14), o que é guardado não prende mais o resto.
FORMATO = "src/plataforma/partida-salva/formato"
GUARDADOS = ("src/plataforma/partida-salva/", "src/aplicacao/desenvolvimento/partidas/", "tests/saves/", "testes/partidas-antigas/")
LISTA = DOCS / "nomes.csv"
CAMPOS = ["atual", "novo", "usos", "aviso", "onde"]
VALIDO = re.compile(r"^[A-Za-z_$][\w$]*$")
RESERVADAS = {"true", "false", "null", "undefined", "async", "await", "type", "interface", "const", "let", "function",
              "return", "import", "export", "from", "as", "of", "in", "new", "this", "class", "extends", "readonly",
              "string", "number", "boolean", "unknown", "never", "void", "if", "else", "for", "while", "switch", "case",
              "break", "continue", "default", "throw", "try", "catch", "finally", "typeof", "keyof", "satisfies", "is",
              "get", "set", "static", "private", "public", "delete", "do", "enum", "declare", "infer", "super", "yield"}


def glossario():
    """{ingles: {tipo: portugues}}: v verbo, n nome, a qualidade, p ligação. `water` é regar e também água."""
    palavras = {}
    with open(DOCS / "glossario.csv", encoding="utf-8") as f:
        for x in csv.DictReader(f, delimiter=";"):
            palavras.setdefault(x["ingles"], {})[x["tipo"]] = x["portugues"]
    return palavras


def em_ingles(identificador, palavras):
    return any(p in palavras for p in partes(identificador))


def palpite(identificador, palavras):
    """Verbo na frente, nome principal depois e o resto ligado por `De`: createLootPool, criarReservaDeLixo."""
    ps, inteiro = [], partes(identificador)
    for i, p in enumerate(inteiro):
        ordem = "vnap" if i == 0 and len(inteiro) > 1 else "anpv" if i and inteiro[i - 1] == "is" else "napv"
        tipos = palavras.get(p, {"n": p})
        tipo = next(t for t in ordem if t in tipos)
        ps.append((tipos[tipo], tipo))
    verbo = [p for p, t in ps[:1] if t == "v"]
    resto = ps[len(verbo):]
    base = [p for p, t in resto if t != "a"]
    base = [x for i, p in enumerate(reversed(base)) for x in (["de", p] if i else [p])]
    base[1:1] = [p for p, t in resto if t == "a"]
    todas = [y for x in verbo + base for y in x.split()]
    if identificador.isupper() or re.fullmatch(r"[A-Z][A-Z0-9_]+", identificador):
        return "_".join(todas).upper()
    junto = "".join(p.capitalize() for p in todas)
    return junto if identificador[0].isupper() else junto[:1].lower() + junto[1:]


def codigos():
    """Tudo que aparece entre aspas ou como chave de .json: pode ser código guardado em arquivo."""
    achados, blindado = set(), (RAIZ / f"{FORMATO}.ts").exists()
    for a in arquivos():
        if "reforma" not in a.parts and not (blindado and nome(a).startswith(GUARDADOS)):
            achados |= {t for t, _ in ler_ts(a.read_text(encoding="utf-8"))[1] if VALIDO.match(t)}
    for a in arquivos("src", "tests", "testes", tipos=(".json",)):
        if blindado and nome(a).startswith(GUARDADOS):
            continue
        achados |= set(re.findall(r'"(\w+)"\s*:', a.read_text(encoding="utf-8")))
    return achados


def todo_o_projeto():
    """Um tsconfig de passagem que junta jogo, robô e roteiros: a troca tem de alcançar os três."""
    caminho = RAIZ / "tsconfig.json"
    original = caminho.read_text(encoding="utf-8")
    junto = re.sub(r'"include":\s*\[[^\]]*\]', '"include": ["src", "tests", "testes", "scripts", "vite.config.ts"]', original)
    junto = re.sub(r'"types":\s*\[[^\]]*\]', '"types": ["vite/client", "node"]', junto)
    caminho.write_text(junto, encoding="utf-8")
    return lambda: caminho.write_text(original, encoding="utf-8")


def levantar(bases):
    """Os nomes em inglês que nascem nestas pastas, e as palavras que o glossário não conhece."""
    palavras, guardados, servidor = glossario(), codigos(), Servidor()
    ficam = {x.split()[0] for x in (DOCS / "ficam-em-ingles.txt").read_text(encoding="utf-8").splitlines() if x and x[0] != "#"}
    vistos, linhas, novas = set(), [], {}
    conhecidas = {q for tipos in palavras.values() for p in tipos.values() for q in p.split()}
    pastas = [(RAIZ / b).resolve() for b in bases]
    for arquivo in arquivos(*bases):
        texto = servidor.abrir(arquivo)
        for achado, posicao in ler_ts(texto)[0]:
            if achado in RESERVADAS or achado in ficam or len(achado) < 2:
                continue
            if not em_ingles(achado, palavras):
                for p in partes(achado):
                    if len(p) > 3 and p not in conhecidas:
                        novas.setdefault(p, achado)
                continue
            if (arquivo, posicao) in vistos:
                continue
            for alvo, onde in servidor.definicoes(arquivo, posicao)[:1]:
                if onde < 0 or (alvo, onde) in vistos:
                    continue
                # Só entra o que nasce aqui; o que vem de outra pasta é da lista dela.
                if not any(alvo == p or alvo.is_relative_to(p) for p in pastas):
                    continue
                if nome(alvo).startswith(FORMATO):
                    continue
                alvo_texto = servidor.abrir(alvo)
                if not alvo_texto.startswith(achado, onde):
                    continue
                vistos.add((alvo, onde))
                lugar = servidor.lugar(alvo_texto, onde)
                aviso = "TEXTO" if achado in guardados and servidor.e_campo(alvo, onde) else ""
                linhas.append({"atual": achado, "novo": "" if aviso else palpite(achado, palavras), "aviso": aviso,
                               "usos": servidor.referencias(alvo, onde),
                               "onde": f"{nome(alvo)}:{lugar['line'] + 1}:{lugar['character'] + 1}"})
    servidor.fechar()
    return sorted(linhas, key=lambda x: x["onde"].split(":")[0]), novas


def listar(bases):
    linhas, novas = levantar(bases)
    with open(LISTA, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, CAMPOS, delimiter=";", lineterminator="\n")
        w.writeheader()
        w.writerows(linhas)
    print(f"{len(linhas)} nomes em {nome(LISTA)}. Corrija a coluna `novo` e rode: python3 scripts/reforma/nomes.py aplicar")
    if novas:
        print("Palavras que o glossário não conhece (se for inglês, acrescente em docs/reforma/glossario.csv e liste de novo):")
        print("  " + ", ".join(f"{p} ({e})" for p, e in sorted(novas.items())[:80]))


def misturou(servidor, guardado, trocas, novo, dono):
    """Compara, uso por uso, para onde cada nome apontava antes e para onde aponta agora."""
    def nova(a, posicao):
        soma = sum(len(e) - (f - c) for c, f, e in trocas.get(a, []) if f <= posicao)
        dentro = next((len(e) - len(novo) for c, _, e in trocas.get(a, []) if c == posicao and e.endswith(novo)), 0)
        return posicao + soma + dentro

    agora = {a: servidor.abrir(a) for a in guardado}
    meus = [(a, c) for a in guardado for c, _, _ in trocas[a]]
    usos = meus + [(a, p) for a, texto in guardado.items() for n, p in ler_ts(texto)[0] if n == novo]
    depois = {(a, p): servidor.definicoes(a, nova(a, p)) for a, p in usos}
    for a, texto in guardado.items():
        servidor.trocar(a, texto)
    antes = {(a, p): servidor.definicoes(a, p) for a, p in usos}
    for a, texto in agora.items():
        servidor.trocar(a, texto)
    eu = (dono[0], nova(*dono))
    iguais = {u: {(d, nova(d, q)) for d, q in antes[u]} == set(depois[u]) for u in usos}
    # Uso meu continua meu; nome que já existia continua apontando para o mesmo lugar.
    return any(not iguais[u] and not (u in meus and eu in depois[u]) for u in usos)


def aplicar():
    with open(LISTA, encoding="utf-8") as f:
        linhas = [x for x in csv.DictReader(f, delimiter=";") if x["novo"].strip()]
    servidor, pendentes, problemas = Servidor(), [], []
    for x in linhas:
        novo = x["novo"].strip()
        if x["aviso"] == "TEXTO" and not novo.startswith("!"):
            problemas.append(f"{x['atual']}: tem aviso TEXTO; comece o novo com ! se for mesmo para trocar")
            continue
        novo = novo.lstrip("!")
        limpo = unicodedata.normalize("NFD", novo).encode("ascii", "ignore").decode()
        if limpo != novo or not VALIDO.match(novo) or novo in RESERVADAS:
            problemas.append(f"{x['atual']}: '{novo}' não serve como nome (sem acento, sem espaço, sem palavra reservada)")
            continue
        caminho, linha, coluna = x["onde"].rsplit(":", 2)
        caminho = RAIZ / caminho
        texto = servidor.abrir(caminho)
        posicao = servidor.posicao(texto, {"line": int(linha) - 1, "character": int(coluna) - 1})
        if not texto.startswith(x["atual"], posicao):
            problemas.append(f"{x['atual']}: não está mais em {x['onde']}; liste de novo")
            continue
        if novo != x["atual"]:
            pendentes.append([caminho, posicao, x["atual"], novo])
    if problemas:
        servidor.fechar()
        sys.exit("Nada foi trocado:\n  " + "\n  ".join(problemas))
    recusados, feitos = [], 0
    for i, (caminho, posicao, atual, novo) in enumerate(pendentes):
        posicao = pendentes[i][1]
        if servidor.abrir(caminho).startswith(novo, posicao) and not servidor.abrir(caminho).startswith(atual, posicao):
            feitos += 1  # já veio junto com a troca de outra linha
            continue
        antes = servidor.referencias(caminho, posicao)
        try:
            trocas = servidor.renomear(caminho, posicao, novo)
        except ValueError as erro:
            recusados.append(f"{atual} -> {novo}: {erro}")
            continue
        guardado = {a: servidor.abrir(a) for a in trocas}
        lugares = [p[1] for p in pendentes]
        for a, lista in trocas.items():
            texto, saida, fim_antes = guardado[a], [], 0
            for comeco, fim, escrito in lista:
                saida += [texto[fim_antes:comeco], escrito]
                fim_antes = fim
            servidor.trocar(a, "".join(saida) + texto[fim_antes:])
            for p in pendentes:
                if p[0] == a:
                    velha = p[1]
                    p[1] += sum(len(e) - (f - c) for c, f, e in lista if f <= velha)
                    # `{ dinheiro: money }`: o nome que falta trocar ficou no fim do pedaço novo.
                    for c, f, e in lista:
                        if c == velha and p is not pendentes[i] and e.endswith(p[2]):
                            p[1] += len(e) - len(p[2])
        depois = servidor.referencias(caminho, pendentes[i][1])
        # Conta diferente: ou o nome novo se misturou com outro, ou só juntou `{ dinheiro: dinheiro }`.
        if depois != antes and misturou(servidor, guardado, trocas, novo, (caminho, posicao)):
            for a, texto in guardado.items():
                servidor.trocar(a, texto)
            for p, lugar in zip(pendentes, lugares):
                p[1] = lugar
            recusados.append(f"{atual} -> {novo}: já existe outro '{novo}' por perto ({nome(caminho)}); escolha outro nome")
            continue
        feitos += 1
    escritos = servidor.gravar()
    servidor.fechar()
    print(f"{feitos} nomes trocados em {escritos} arquivos. Agora: npm run fix && npm run check")
    if recusados:
        print("Ficaram como estavam:\n  " + "\n  ".join(recusados))


def contar(bases):
    palavras, total = glossario(), {}
    for a in arquivos(*bases):
        if "reforma" not in a.parts:
            for n in {n for n, _ in ler_ts(a.read_text(encoding="utf-8"))[0] if n not in RESERVADAS and em_ingles(n, palavras)}:
                total.setdefault(n, set()).add(nome(a))
    return total


def principal():
    acao, *bases = sys.argv[1:] or [""]
    if acao == "contar":
        return print(f"{len(contar(bases))} nomes diferentes com palavra inglesa (inclui os do Three.js e do navegador)")
    if acao not in ("listar", "aplicar") or (acao == "listar" and not bases):
        sys.exit(__doc__)
    voltar = todo_o_projeto()
    try:
        listar(bases) if acao == "listar" else aplicar()
    finally:
        voltar()


if __name__ == "__main__":
    principal()
