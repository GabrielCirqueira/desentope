#!/usr/bin/env python3
"""Lista única do que falta (docs/historico/FALTA.md) e a trava que não deixa encerrar antes da hora.

python3 scripts/registro/falta.py                 quanto falta e o próximo item
python3 scripts/registro/falta.py feito F05       confere a prova, roda o make check e marca
python3 scripts/registro/falta.py travado F05     adia um item depois de 3 tentativas escritas
python3 scripts/registro/falta.py ligar           o dono liga a trava (uma vez, fora do Claude Code)
python3 scripts/registro/falta.py pausar|continuar|desligar
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent.parent
LISTA = RAIZ / "docs/historico/FALTA.md"
PROVAS = RAIZ / "docs/historico/progresso/provas"
AJUSTES = RAIZ / ".claude/settings.json"
PAUSA = RAIZ / ".claude/PAUSA"
# Com duas IAs, cada cópia do projeto diz em `.local/fila` (fora do git) quais itens são dela.
FILA = RAIZ / ".local/fila"
# Daqui em diante os itens fecham o jogo todo: só com tudo o que vem antes já pronto.
FINAL = 36
CLAUDE_MD = RAIZ / "CLAUDE.md"
MAX_TRAVADOS = 4
LINHA = re.compile(r"^- \[(.)\] (F\d+) · (.+)$", re.M)
PROIBIDO = ["em parte", "falta ver", "não vi", "não consegui", "não testei", "não rodei",
            "não conferi", "fica para depois", "todo(", "parcialmente"]
MARCA = "<!-- trabalho-direto -->"
REGRA = f"""
{MARCA}
## Trabalho direto

Enquanto `python3 scripts/registro/falta.py` mostrar item aberto:

- `docs/historico/DECISOES-DO-DONO.md` e `docs/historico/FALTA.md` valem mais que o resto deste arquivo. Onde aqui diz "pare e pergunte" ou "peça aprovação", use o que está lá e siga.
- Um item por vez, até o fim. Sem resumo entre um e outro, sem perguntar e sem "feito em parte".
<!-- fim-trabalho-direto -->
"""


def ler():
    texto = LISTA.read_text(encoding="utf-8")
    return texto, [list(m) for m in LINHA.findall(texto)]


def detalhe(texto, item):
    m = re.search(rf"^### {item} · .*?(?=^### F|^## |\Z)", texto, re.M | re.S)
    return m.group(0).strip() if m else ""


def pede(texto, item):
    m = re.search(r"Prova: (?:fotos (\d+)|sa[ií]da)", detalhe(texto, item))
    return int(m.group(1)) if m and m.group(1) else 0


def problemas(texto, item):
    """O que falta na prova. Vazio quer dizer que ela serve."""
    pasta = PROVAS / item
    nota = pasta / "prova.md"
    if not nota.is_file():
        return [f"falta {nota.relative_to(RAIZ)}"]
    escrito = nota.read_text(encoding="utf-8")
    ruim = [f"prova.md sem a parte '{p}'" for p in ("## O que mudou", "## O que vi") if p not in escrito]
    if len(escrito) < 250:
        ruim.append("prova.md curto demais: diga o que viu, foto por foto ou número por número")
    final = escrito.split("## O que mudou")[-1].lower()
    ruim += [f"prova.md diz '{p}': então não está pronto" for p in PROIBIDO if p in final]
    fotos = [f for f in pasta.iterdir() if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")]
    boas = {hashlib.md5(f.read_bytes()).hexdigest() for f in fotos if f.stat().st_size > 8000}
    n = pede(texto, item)
    if len(boas) < n:
        ruim.append(f"são {n} fotos diferentes, e só {len(boas)} servem")
    if n == 0:
        saida = pasta / "saida.txt"
        if not saida.is_file() or saida.stat().st_size < 80:
            ruim.append(f"falta {saida.relative_to(RAIZ)} com a saída do comando")
    return ruim


def situacao():
    texto, itens = ler()
    for i in itens:
        if i[0] == "x" and problemas(texto, i[1]):
            i[0] = " "
    abertos = [i for i in itens if i[0] == " "]
    adiados = [i for i in itens if i[0] == "?"]
    if adiados and abertos == [itens[-1]]:  # o último item fecha tudo: espera os adiados
        abertos = []
    return texto, itens, abertos, adiados


def marcar(item, sinal):
    texto = LISTA.read_text(encoding="utf-8")
    novo = re.sub(rf"^- \[.\] {item} ·", f"- [{sinal}] {item} ·", texto, count=1, flags=re.M)
    LISTA.write_text(novo, encoding="utf-8")


def minha(abertos):
    """Os itens abertos desta cópia, na ordem da lista."""
    if not FILA.is_file():
        return abertos
    donos = set(re.findall(r"F\d+", FILA.read_text(encoding="utf-8").upper()))
    antes = any(int(i[1][1:]) < FINAL for i in abertos)
    return [i for i in abertos if i[1] in donos and not (antes and int(i[1][1:]) >= FINAL)]


def resumo():
    texto, itens, abertos, adiados = situacao()
    travados = [i for i in itens if i[0] == "!"]
    prontos = len(itens) - len(abertos) - len(adiados) - len(travados)
    linhas = [f"ABERTOS: {len(abertos) + len(adiados)}  PRONTOS: {prontos}/{len(itens)}  TRAVADOS: {len(travados)}"]
    fila = minha(abertos) or minha(adiados)
    if fila:
        volta = "" if abertos else " (segunda volta: tente um jeito novo)"
        linhas += ["", f"PRÓXIMO{volta}:", "", detalhe(texto, fila[0][1])]
    else:
        linhas += ["Lista terminada." if not abertos + adiados else
                   "Nada seu aberto agora: os itens que faltam são da outra cópia (git pull)."]
    return "\n".join(linhas), fila


def feito(item):
    texto, _, abertos, adiados = situacao()
    abertos, adiados = minha(abertos), minha(adiados)
    fila = abertos or adiados
    if not fila or item not in [i[1] for i in fila]:
        return f"{item} não está aberto agora."
    if abertos and item != fila[0][1]:
        return f"Fora da ordem. O próximo é {fila[0][1]}."
    ruim = problemas(texto, item)
    if ruim:
        return f"{item} ainda não está pronto:\n- " + "\n- ".join(ruim)
    conf = subprocess.run(["npm", "run", "check"], cwd=RAIZ, capture_output=True, text=True)
    if conf.returncode:
        return f"{item}: o make check falhou.\n" + (conf.stdout + conf.stderr)[-2500:]
    marcar(item, "x")
    return f"{item} pronto. Faça o commit '{item}: ...', envie e siga.\n\n" + resumo()[0]


def travado(item):
    texto, itens, abertos, adiados = situacao()
    estado = next((i[0] for i in itens if i[1] == item), None)
    nota = PROVAS / item / "prova.md"
    escrito = nota.read_text(encoding="utf-8") if nota.is_file() else ""
    if any(f"Tentativa {n}" not in escrito for n in (1, 2, 3)):
        return f"Escreva Tentativa 1, 2 e 3 em {nota.relative_to(RAIZ)}, cada uma com um caminho diferente."
    if estado == " ":
        marcar(item, "?")
        return f"{item} adiado para o fim da lista.\n\n" + resumo()[0]
    if estado == "?" and not abertos:
        if "Segunda volta" not in escrito:
            return "Tente mais uma vez, de outro jeito, e escreva 'Segunda volta' no prova.md."
        if len([i for i in itens if i[0] == "!"]) >= MAX_TRAVADOS:
            return f"Já são {MAX_TRAVADOS} travados. Este precisa ser feito."
        marcar(item, "!")
        return f"{item} travado de vez. Conte ao dono no F53.\n\n" + resumo()[0]
    return f"{item} não pode ser travado agora."


def trava():
    """Gancho Stop do Claude Code: com item aberto, manda continuar."""
    if PAUSA.exists():
        return
    texto, fila = resumo()
    if not fila:
        return
    motivo = (
        f"Ainda não acabou. {texto.splitlines()[0]}\n"
        f"Continue agora no {fila[0][1]} · {fila[0][2]}. Rode `python3 scripts/registro/falta.py` para ver o texto dele.\n"
        "Não escreva resumo, não pergunte e não ofereça opções: as respostas estão em docs/historico/DECISOES-DO-DONO.md. "
        "Se um comando em segundo plano está rodando, leia a saída dele ou adiante a prova do item."
    )
    print(json.dumps({"decision": "block", "reason": motivo}, ensure_ascii=False))


def retomar():
    if PAUSA.exists():
        return
    texto, fila = resumo()
    if fila:
        print("Trabalho direto em andamento (docs/historico/FALTA.md). Continue daqui, sem perguntar.\n\n" + texto)


GANCHOS = {
    "Stop": {"hooks": [{"type": "command", "timeout": 60,
                        "command": 'python3 "$CLAUDE_PROJECT_DIR/scripts/registro/falta.py" trava'}]},
    "SessionStart": {"hooks": [{"type": "command", "timeout": 60,
                                "command": 'python3 "$CLAUDE_PROJECT_DIR/scripts/registro/falta.py" retomar'}]},
}


def sem_os_meus(ajustes):
    ganchos = ajustes.get("hooks", {})
    for nome in list(ganchos):
        ganchos[nome] = [g for g in ganchos[nome] if "scripts/registro/falta.py" not in json.dumps(g)]
        if not ganchos[nome]:
            del ganchos[nome]
    if not ganchos:
        ajustes.pop("hooks", None)
    return ajustes


def ligar(sim=True):
    AJUSTES.parent.mkdir(exist_ok=True)
    ajustes = json.loads(AJUSTES.read_text(encoding="utf-8")) if AJUSTES.is_file() else {}
    ajustes = sem_os_meus(ajustes)
    md = CLAUDE_MD.read_text(encoding="utf-8") if CLAUDE_MD.is_file() else ""
    md = re.sub(rf"\n*{MARCA}.*?<!-- fim-trabalho-direto -->\n?", "\n", md, flags=re.S)
    if sim:
        for nome, gancho in GANCHOS.items():
            ajustes.setdefault("hooks", {}).setdefault(nome, []).append(gancho)
        md = md.rstrip("\n") + "\n" + REGRA
    AJUSTES.write_text(json.dumps(ajustes, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    if md.strip():
        CLAUDE_MD.write_text(md, encoding="utf-8")
    PAUSA.unlink(missing_ok=True)
    return ("Trava ligada. Feche o Claude Code, abra de novo e cole o comando do PROMPT-TERMINAR.md."
            if sim else "Trava desligada.")


def principal():
    acao, *resto = sys.argv[1:] or ["resumo"]
    item = resto[0].upper() if resto else ""
    if acao in ("feito", "travado") and not item:
        sys.exit(f"Diga o item: python3 scripts/registro/falta.py {acao} F05")
    if acao == "trava":
        return trava()
    if acao == "retomar":
        return retomar()
    if acao == "pausar":
        PAUSA.parent.mkdir(exist_ok=True)
        PAUSA.touch()
        return print("Pausado. O Claude Code já pode parar. Para voltar: python3 scripts/registro/falta.py continuar")
    if acao == "continuar":
        PAUSA.unlink(missing_ok=True)
        return print("Trava de volta.")
    acoes = {"resumo": lambda: resumo()[0], "feito": lambda: feito(item), "travado": lambda: travado(item),
             "ligar": ligar, "desligar": lambda: ligar(False)}
    if acao not in acoes:
        sys.exit(__doc__)
    print(acoes[acao]())


if __name__ == "__main__":
    principal()
