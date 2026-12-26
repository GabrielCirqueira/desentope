"""O palpite do nome em português: ordem das palavras, `do`/`da` e concordância."""
import re

from base import partes

UNIDADES = {"seconds", "meters", "radians", "degrees", "dollars", "hertz", "ms", "pixels", "minutes", "percent"}
FEMININAS_FORA_DA_REGRA = {"mao", "cor", "luz", "voz", "vez", "acao", "forca", "flor", "parede", "base", "parte", "fonte", "grade",
                           "chave", "nuvem", "imagem", "margem", "viagem", "folhagem", "mensagem", "pose", "arte", "ponte", "etapa",
                           "torre", "arvore", "pele", "serie", "sequencia", "ordem", "rede", "pilha", "frente", "noite", "tarde",
                           "metade", "largura", "raiz", "fase", "fachada"}
MASCULINAS_EM_A = {"mapa", "dia", "tema", "problema", "sistema", "clima", "programa", "tampa_", "dilema", "esquema", "cinema", "fantasma"}
NEUTRAS = {"grande", "verde", "azul", "simples", "livre", "leve", "forte", "breve", "igual", "total", "visivel", "atual", "local"}


def feminina(palavra):
    p = palavra.split()[0]
    singular = re.sub(r"oes$", "ao", p)
    singular = singular[:-1] if singular.endswith("s") and not singular.endswith("ss") and len(singular) > 3 else singular
    if singular in MASCULINAS_EM_A:
        return False
    return singular in FEMININAS_FORA_DA_REGRA or singular.endswith(("a", "cao", "sao", "dade", "gem", "agem"))


def no_plural(palavra):
    p = palavra.split()[0]
    return p.endswith("s") and p not in ("mais", "tres", "gas", "lapis", "onibus", "bonus")


def concordar(adjetivo, nome):
    if " " in adjetivo or adjetivo in NEUTRAS:
        return adjetivo
    saida = adjetivo
    if feminina(nome) and saida.endswith("o") and not saida.endswith("ao"):
        saida = saida[:-1] + "a"
    if no_plural(nome) and saida[-1] in "aeo":
        saida += "s"
    return saida


def ligar(nome):
    if no_plural(nome):
        return "das" if feminina(nome) else "dos"
    return "da" if feminina(nome) else "do"


def grupo(palavras_do_grupo, tabela):
    """`big target model` vira `modelo do alvo grande`: o nome principal é o último."""
    if not palavras_do_grupo:
        return ""
    pecas, pendentes = [], []
    for p in palavras_do_grupo:
        tipos = tabela.get(p, {"n": p})
        if "a" in tipos and p is not palavras_do_grupo[-1] or "n" not in tipos and "a" in tipos:
            pendentes.append(tipos["a"])
            continue
        texto = tipos.get("n") or tipos.get("v") or tipos.get("p") or p
        pecas.append(" ".join([texto] + [concordar(a, texto) for a in pendentes]))
        pendentes = []
    if pendentes:
        base = pecas[-1] if pecas else ""
        fim = [concordar(a, base) if base else a for a in pendentes]
        if pecas:
            pecas[-1] = " ".join([base] + fim)
        else:
            pecas = [" ".join(fim)]
    saida = pecas[-1]
    for p in reversed(pecas[:-1]):
        saida += f" {ligar(p)} {p}"
    return saida


def frase(ps, tabela):
    if len(ps) > 1 and ps[-1] in UNIDADES and ps[:-1] != ["per"]:
        if "per" in ps:
            corte = ps.index("per")
            return f"{frase(ps[corte - 1:corte], tabela)} {frase(ps[:corte - 1], tabela) if corte > 1 else ''} por {grupo([ps[-1]], tabela)}"
        return f"{frase(ps[:-1], tabela)} em {grupo([ps[-1]], tabela)}"
    for i, p in enumerate(ps):
        so_ligacao = set(tabela.get(p, {})) == {"p"}
        if so_ligacao and 0 < i < len(ps) - 1:
            return f"{frase(ps[:i], tabela)} {tabela[p]['p']} {frase(ps[i + 1:], tabela)}"
        if so_ligacao and i == 0 and len(ps) > 1:
            return f"{tabela[p]['p']} {frase(ps[1:], tabela)}"
        if so_ligacao and i == len(ps) - 1 and i:
            return f"{frase(ps[:-1], tabela)} {tabela[p]['p']}"
    return grupo(ps, tabela)


def palpite(identificador, tabela):
    ps = partes(identificador)
    constante = re.fullmatch(r"[A-Z][A-Z0-9_]*", identificador)
    tipo = identificador[0].isupper()
    if not constante and not tipo and len(ps) > 1:
        primeira = tabela.get(ps[0], {})
        if ps[0] == "on":
            verbo = tabela.get(ps[1], {}).get("v")
            texto = f"ao {verbo or grupo([ps[1]], tabela)}" + (f" {grupo(ps[2:], tabela)}" if ps[2:] else "")
        elif "v" in primeira:
            segundo = tabela.get(ps[1], {})
            modal = ps[0] in ("can", "should", "need", "needs", "want", "wants")
            if modal and "v" in segundo:
                texto = f"{primeira['v']} {segundo['v']}" + (f" {frase(ps[2:], tabela)}" if ps[2:] else "")
            else:
                texto = f"{primeira['v']} {frase(ps[1:], tabela)}"
        else:
            texto = frase(ps, tabela)
    else:
        texto = frase(ps, tabela)
    palavras = texto.split()
    if constante:
        return "_".join(palavras).upper()
    junto = "".join(p.capitalize() for p in palavras)
    return junto if tipo else junto[:1].lower() + junto[1:]
