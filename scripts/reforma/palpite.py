"""O palpite do nome em português: ordem das palavras, `do`/`da` e concordância."""
import re

from base import partes

UNIDADES = {"seconds", "meters", "radians", "degrees", "dollars", "hertz", "ms", "pixels", "minutes", "percent"}
FEMININAS_FORA_DA_REGRA = {"mao", "cor", "luz", "voz", "vez", "acao", "forca", "flor", "parede", "base", "parte", "fonte", "grade",
                           "chave", "nuvem", "imagem", "margem", "viagem", "folhagem", "mensagem", "pose", "arte", "ponte", "etapa",
                           "torre", "arvore", "pele", "serie", "sequencia", "ordem", "rede", "pilha", "frente", "noite", "tarde",
                           "metade", "largura", "raiz", "fase", "fachada", "regiao", "ligacao", "classe", "tela", "colisao", "vibracao",
                           "visao", "divisao", "luz", "rede", "chuva", "sede", "capacidade", "qualidade"}
MASCULINAS_EM_A = {"mapa", "dia", "tema", "problema", "sistema", "clima", "programa", "tampa_", "dilema", "esquema", "cinema", "fantasma"}
NEUTRAS = {"grande", "verde", "azul", "simples", "livre", "leve", "forte", "breve", "igual", "total", "visivel", "atual", "local", "perto", "longe", "manual", "principal", "adiante", "proximo daqui"}


def feminina(palavra):
    p = palavra.split()[0]
    singular = re.sub(r"oes$", "ao", p)
    singular = re.sub(r"(z|r)es$", r"\1", singular)
    singular = singular[:-1] if singular.endswith("s") and not singular.endswith("ss") and len(singular) > 3 else singular
    if singular in MASCULINAS_EM_A:
        return False
    return singular in FEMININAS_FORA_DA_REGRA or singular.endswith(("a", "cao", "sao", "dade", "gem", "agem"))


def no_plural(palavra):
    p = palavra.split()[0]
    return p.endswith("s") and p not in ("mais", "tres", "gas", "lapis", "onibus", "bonus")


def concordar(adjetivo, nome):
    if " " in adjetivo or adjetivo.endswith("ndo") or adjetivo in ("perto", "longe", "adiante"):
        return adjetivo
    if adjetivo in NEUTRAS or adjetivo.endswith("l"):
        return plural(adjetivo) if no_plural(nome) else adjetivo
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


ANTES_DO_NOME = {"ultimo", "proximo", "primeiro", "segundo", "melhor", "pior", "maior", "menor", "novo", "outro", "mesmo", "todo",
                 "meio", "cada", "qualquer"}
# Palavras que só fazem sentido juntas.
JUNTAS = {
    ("draw", "calls"): "chamadas de desenho", ("give", "up"): "desistencia", ("frame", "rate"): "ritmo dos quadros",
    ("full", "screen"): "tela cheia", ("shadow", "map"): "mapa de sombra", ("save", "game"): "partida salva",
    ("new", "game"): "jogo novo", ("pixel", "ratio"): "densidade", ("aspect", "ratio"): "proporcao",
    ("big", "object"): "objeto grande", ("big", "objects"): "objetos grandes", ("play", "seconds"): "segundos jogados",
}


def plural(palavra):
    ps = palavra.split()
    p = ps[0]
    if p.endswith(("s", "x")):
        novo = p
    elif p.endswith("ao"):
        novo = p[:-2] + "oes"
    elif p.endswith(("r", "z")):
        novo = p + "es"
    elif p.endswith("el"):
        novo = p[:-2] + "eis"
    elif p.endswith("al"):
        novo = p[:-2] + "ais"
    elif p.endswith("m"):
        novo = p[:-1] + "ns"
    else:
        novo = p + "s"
    return " ".join([novo] + ps[1:])


def juntar(nome, adjetivos):
    antes = [concordar(a, nome) for a in adjetivos if a in ANTES_DO_NOME]
    depois = [concordar(a, nome) for a in adjetivos if a not in ANTES_DO_NOME]
    return " ".join(antes + [nome] + depois)


def grupo(ps, tabela):
    """`big target model` vira `modelo do alvo grande`: o nome principal é o último."""
    if not ps:
        return ""
    if tuple(ps) in JUNTAS:
        return JUNTAS[tuple(ps)]
    if len(ps) > 1 and ps[-1] == "all":
        return f"{grupo(ps[:-1], tabela)} toda" if feminina(grupo(ps[:-1], tabela)) else f"{grupo(ps[:-1], tabela)} todo"
    if len(ps) > 1 and ps[-1] == "count":
        return f"quantidade de {plural(grupo(ps[:-1], tabela))}"
    if len(ps) > 1 and ps[-1] == "left":
        resto = grupo(ps[:-1], tabela)
        return f"{resto} {'restantes' if no_plural(resto) else 'restante'}"
    pecas, pendentes = [], []
    for i, p in enumerate(ps):
        tipos = tabela.get(p, {"n": p})
        if "a" in tipos and ("n" not in tipos or i < len(ps) - 1):
            pendentes.append(tipos["a"])
            continue
        pecas.append(juntar(tipos.get("n") or tipos.get("v") or tipos.get("p") or p, pendentes))
        pendentes = []
    if pendentes:
        if pecas:
            pecas[-1] = juntar(pecas[-1], pendentes)
        else:
            pecas = [" ".join(reversed(pendentes))]
    saida = pecas[-1]
    for p in reversed(pecas[:-1]):
        primeiro = p.split()[0]
        saida += f" {ligar(p) if primeiro not in ANTES_DO_NOME else ligar(p.split()[-1])} {p}"
    return saida


def contrair(ligacao, resto):
    """`em mochila` vira `na mochila`; com letra de eixo (`emX`) fica como está."""
    primeira = resto.split()[0] if resto else ""
    if ligacao != "em" or len(primeira) < 2 or primeira in ANTES_DO_NOME or primeira in ("cinco", "volta", "segundos", "uma"):
        return f"{ligacao} {resto}"
    return ("nas" if feminina(primeira) else "nos") + " " + resto if no_plural(primeira) else ("na" if feminina(primeira) else "no") + " " + resto


def com_unidade(ps, unidade, tabela):
    """`dropSeconds`: `quedaEmSegundos`. Sem nome para a ação, `segundosParaSoltar`."""
    medida = grupo([unidade], tabela)
    if len(ps) == 1 and set(tabela.get(ps[0], {"n": 1})) == {"v"}:
        return f"{medida} para {tabela[ps[0]]['v']}"
    if set(tabela.get(ps[0], {"n": 1})) == {"v"}:
        return f"{medida} para {tabela[ps[0]]['v']} {frase(ps[1:], tabela)}"
    return f"{frase(ps, tabela)} em {medida}"


def frase(ps, tabela):
    if not ps:
        return ""
    if tuple(ps) in JUNTAS:
        return JUNTAS[tuple(ps)]
    if len(ps) > 2 and ps[-1] in UNIDADES and ps[-2] == "at":
        return f"{frase(ps[:-2], tabela)} em {grupo([ps[-1]], tabela)}"
    if len(ps) > 1 and ps[-1] in UNIDADES and ps[-2] != "per":
        return com_unidade(ps[:-1], ps[-1], tabela)
    if "per" in ps[1:-1]:
        corte = ps.index("per")
        return f"{frase(ps[:corte], tabela)} por {frase(ps[corte + 1:], tabela)}"
    for i, p in enumerate(ps):
        if set(tabela.get(p, {})) != {"p"}:
            continue
        ligacao = tabela[p]["p"]
        if i == 0:
            return contrair(ligacao, frase(ps[1:], tabela)).strip()
        return f"{frase(ps[:i], tabela)} {contrair(ligacao, frase(ps[i + 1:], tabela))}".strip()
    return grupo(ps, tabela)


VERBOS_COM_LIGACAO = {("react", "to"): "reagir a", ("give", "up"): "desistir", ("stand", "up"): "levantar", ("warm", "up"): "aquecer",
                      ("look", "at"): "olhar para", ("wait", "for"): "esperar", ("take", "off"): "desligar", ("take", "over"): "assumir",
                      ("go", "to"): "ir para", ("add", "to"): "por em", ("move", "to"): "mover para", ("clean", "up"): "limpar"}
MODAIS = {"can", "should", "need", "needs", "want", "wants"}


def acao(ps, tabela):
    """Função: o verbo na frente. `is`, `has` e `can` viram pergunta."""
    primeira = tabela.get(ps[0], {})
    if tuple(ps[:2]) in VERBOS_COM_LIGACAO:
        return f"{VERBOS_COM_LIGACAO[tuple(ps[:2])]} {frase(ps[2:], tabela)}"
    if "n" in primeira and len(ps) > 1 and ps[1] in ("of", "at", "for", "from", "in", "on", "per"):
        return frase(ps, tabela)
    if ps[0] == "on":
        verbo = tabela.get(ps[1], {}).get("v")
        return f"ao {verbo or grupo([ps[1]], tabela)} {frase(ps[2:], tabela)}"
    if ps[0] in MODAIS and "v" in tabela.get(ps[1], {}):
        return f"{primeira.get('v', ps[0])} {acao(ps[1:], tabela) if len(ps) > 2 else tabela[ps[1]]['v']}"
    if "v" in primeira and ps[1:] == ["all"]:
        return f"{primeira['v']} tudo"
    if "v" in primeira:
        return f"{primeira['v']} {frase(ps[1:], tabela)}"
    return frase(ps, tabela)


def palpite(identificador, tabela, funcao=False, escolhidos=None):
    if escolhidos and identificador in escolhidos:
        return escolhidos[identificador]
    ps = partes(identificador)
    if re.match(r"u[A-Z]", identificador):
        return "u" + palpite(identificador[1:], tabela)
    constante = re.fullmatch(r"[A-Z][A-Z0-9_]*", identificador)
    tipo = identificador[0].isupper()
    if ps[0] == "is" and len(ps) > 1:
        resto = frase(ps[1:], tabela)
        texto = ("esta " if len(ps) == 2 and re.search(r"[aei]d[oa]$|ndo$|[aeo]rto$", resto) else "eh ") + resto
    elif not constante and not tipo and len(ps) > 1 and (funcao or ps[0] in ("on", "has", "can", "should")
                                                    or set(tabela.get(ps[0], {})) == {"v"} and ps[-1] not in UNIDADES):
        texto = acao(ps, tabela)
    elif funcao and len(ps) == 1 and "v" in tabela.get(ps[0], {}):
        texto = tabela[ps[0]]["v"]
    else:
        texto = frase(ps, tabela)
    palavras = texto.split()
    if constante:
        return "_".join(palavras).upper()
    junto = "".join(p[:1].upper() + p[1:] for p in palavras)
    return junto if tipo else junto[:1].lower() + junto[1:]
