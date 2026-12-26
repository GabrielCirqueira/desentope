#!/usr/bin/env python3
"""A lista da reforma (docs/reforma/ROADMAP.md) e a trava que não deixa encerrar antes da hora.

python3 scripts/reforma/lista.py                 quanto falta e o próximo item
python3 scripts/reforma/lista.py feito R20       confere o item inteiro e marca
python3 scripts/reforma/lista.py travado R20     adia um item, com 3 tentativas escritas
python3 scripts/reforma/lista.py ligar           o dono liga a trava (uma vez, fora do Claude Code)
python3 scripts/reforma/lista.py pausar|continuar|desligar
"""
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "arrumacao"))
from base import RAIZ  # noqa: E402

DOCS = RAIZ / "docs/reforma"
LISTA = DOCS / "ROADMAP.md"
AJUSTES = RAIZ / ".claude/settings.json"
PAUSA = RAIZ / ".claude/PAUSA"
CLAUDE_MD = RAIZ / "CLAUDE.md"
MAX_TRAVADOS = 3
LINHA = re.compile(r"^- \[(.)\] (R\d+) · (.+)$", re.M)
PARTES_DO_DOCUMENTO = ("## O que é", "## Como funciona", "## Onde mexer", "## Cuidados")
REGRA = """
<!-- reforma -->
## Reforma do código em andamento

Enquanto `python3 scripts/reforma/lista.py` mostrar item aberto:

- `docs/reforma/ROADMAP.md` e `docs/reforma/PADRAO.md` valem mais que o resto deste arquivo. Onde aqui diz "pare e pergunte", "peça aprovação" ou "nomes em inglês", siga o que está lá.
- O jogo não muda: nem número, nem ordem, nem visual, nem texto. Se `npm run retrato` acusar diferença, o erro é da reforma: desfaça e refaça.
- Um item por vez, até o fim, sem resumo entre um e outro e sem perguntar.
<!-- fim-reforma -->
"""


def ler():
    texto = LISTA.read_text(encoding="utf-8")
    return texto, [list(m) for m in LINHA.findall(texto)]


def detalhe(texto, item):
    m = re.search(rf"^### {item} · .*?(?=^### R|^## |\Z)", texto, re.M | re.S)
    return m.group(0).strip() if m else ""


def ordem(texto, item, chave):
    """O que o item manda conferir: `Pastas:`, `Documento:`, `Rodar:` e `Retrato:`."""
    m = re.search(rf"^- {chave}: (.+)$", detalhe(texto, item), re.M)
    return [p.strip().strip("`") for p in m.group(1).split(";")] if m else []


def fila():
    texto, itens = ler()
    abertos = [i for i in itens if i[0] == " "]
    adiados = [i for i in itens if i[0] == "?"]
    if adiados and abertos == [itens[-1]]:  # o último fecha tudo: espera os adiados
        abertos = []
    return texto, itens, abertos, adiados


def marcar(item, sinal):
    texto = LISTA.read_text(encoding="utf-8")
    LISTA.write_text(re.sub(rf"^- \[.\] {item} ·", f"- [{sinal}] {item} ·", texto, count=1, flags=re.M), encoding="utf-8")


def resumo():
    texto, itens, abertos, adiados = fila()
    travados = [i for i in itens if i[0] == "!"]
    prontos = len([i for i in itens if i[0] == "x"])
    linhas = [f"ABERTOS: {len(abertos) + len(adiados)}  PRONTOS: {prontos}/{len(itens)}  TRAVADOS: {len(travados)}"]
    vez = abertos or adiados
    linhas += ["", "PRÓXIMO:" if abertos else "PRÓXIMO (segunda volta: tente outro caminho):", "",
               detalhe(texto, vez[0][1])] if vez else ["Reforma terminada."]
    return "\n".join(linhas), vez


def falta_no_documento(caminho):
    arquivo = RAIZ / caminho
    if not arquivo.is_file():
        return [f"falta escrever {caminho}"]
    texto = arquivo.read_text(encoding="utf-8")
    ruim = []
    if caminho.startswith("docs/funcionalidades/"):
        ruim = [f"{caminho}: falta a parte '{p}'" for p in PARTES_DO_DOCUMENTO if p not in texto]
    if len(texto) < 700:
        ruim.append(f"{caminho}: curto demais para ajudar alguém")
    for citado in set(re.findall(r"`((?:src|scripts|testes|docs)/[\w./-]+)`", texto)):
        if not (RAIZ / citado).exists():
            ruim.append(f"{caminho}: cita {citado}, que não existe")
    return ruim


def rodar(comando):
    r = subprocess.run(comando, cwd=RAIZ, shell=True, capture_output=True, text=True)
    return "" if r.returncode == 0 else f"`{comando}` falhou:\n" + (r.stdout + r.stderr)[-2500:]


def comandos_do_npm():
    return json.loads((RAIZ / "package.json").read_text(encoding="utf-8")).get("scripts", {})


def falta_no_item(texto, item):
    """O que dá para ver sem rodar nada: documento escrito e pastas dentro do padrão."""
    from medir import medir
    ruim = [x for d in ordem(texto, item, "Documento") for x in falta_no_documento(d)]
    pastas = ordem(texto, item, "Pastas")
    ruim += [f"a pasta {p} não existe" for p in pastas if not (RAIZ / p).exists()]
    if pastas and not ruim:
        ruim += [f"{titulo}: {x}" for titulo, achados in medir(pastas).items() for x in achados]
    return ruim


def comandos_dos_itens(texto, itens):
    """Cada comando uma vez só, mesmo que vários itens peçam o mesmo."""
    comandos = ["npm run check"]
    for item in itens:
        comandos += ordem(texto, item, "Rodar")
        retrato = (ordem(texto, item, "Retrato") or ["regras"])[0]
        comandos += {"não": [], "tudo": ["npm run retrato", "npm run retrato:telas"]}.get(retrato, ["npm run retrato"])
    return list(dict.fromkeys(comandos))


def feito(itens):
    """Um item, ou vários seguidos conferidos de uma vez no código final deles."""
    texto, _, abertos, adiados = fila()
    vez = [i[1] for i in abertos or adiados]
    fora = [i for i in itens if i not in vez]
    if fora:
        return f"{', '.join(fora)}: não está aberto agora."
    if abertos and itens != vez[:len(itens)]:
        return f"Fora da ordem. O próximo é {vez[0]}."
    for item in itens:
        ruim = falta_no_item(texto, item)
        if ruim:
            return f"{item} ainda não está pronto ({len(ruim)}):\n- " + "\n- ".join(ruim[:60])
    tem, comandos, grupo = comandos_do_npm(), comandos_dos_itens(texto, itens), " ".join(itens)
    for comando in comandos:
        m = re.fullmatch(r"npm run ([\w:-]+).*", comando)
        if m and m[1] not in tem:
            return f"{grupo}: falta o comando `{comando}` no package.json."
    # Os do item vão um por vez: uns gravam em `dist/`, e `medir` precisa da placa só para ele.
    juntos = [c for c in comandos if c == "npm run check" or c.startswith("npm run retrato")]
    for comando in [c for c in comandos if c not in juntos]:
        erro = rodar(comando)
        if erro:
            return f"{grupo} ainda não está pronto: {erro}"
    with ThreadPoolExecutor(len(juntos)) as ao_mesmo_tempo:
        erros = [e for e in ao_mesmo_tempo.map(rodar, juntos) if e]
    if erros:
        return f"{grupo} ainda não está pronto: " + "\n".join(erros)
    for item in itens:
        marcar(item, "x")
    return f"{grupo} pronto. Faça o commit, envie e siga.\n\n" + resumo()[0]


def travado(item):
    _, itens, abertos, _ = fila()
    estado = next((i[0] for i in itens if i[1] == item), None)
    nota = DOCS / f"travados/{item}.md"
    escrito = nota.read_text(encoding="utf-8") if nota.is_file() else ""
    if any(f"Tentativa {n}" not in escrito for n in (1, 2, 3)):
        return f"Escreva Tentativa 1, 2 e 3 em docs/reforma/travados/{item}.md, cada uma por um caminho diferente."
    if estado == " ":
        marcar(item, "?")
        return f"{item} adiado para o fim da lista. Deixe o código dele como estava (check passando).\n\n" + resumo()[0]
    if estado == "?" and not abertos:
        if "Segunda volta" not in escrito:
            return "Tente mais uma vez e escreva 'Segunda volta' no mesmo arquivo."
        if len([i for i in itens if i[0] == "!"]) >= MAX_TRAVADOS:
            return f"Já são {MAX_TRAVADOS} travados. Este precisa ser feito."
        marcar(item, "!")
        return f"{item} travado de vez. Conte ao dono no último item.\n\n" + resumo()[0]
    return f"{item} não pode ser travado agora."


def trava():
    """Gancho Stop do Claude Code: com item aberto, manda continuar."""
    if PAUSA.exists() or not LISTA.is_file():
        return
    texto, vez = resumo()
    if vez:
        print(json.dumps({"decision": "block", "reason": (
            f"Ainda não acabou. {texto.splitlines()[0]}\nContinue agora no {vez[0][1]} · {vez[0][2]}. "
            "Rode `python3 scripts/reforma/lista.py` para ver o texto dele. Não escreva resumo e não pergunte: as respostas "
            "estão em docs/reforma/ROADMAP.md e docs/reforma/PADRAO.md. Se um comando em segundo plano está rodando, leia a saída dele."
        )}, ensure_ascii=False))


def retomar():
    if not PAUSA.exists() and LISTA.is_file():
        texto, vez = resumo()
        if vez:
            print("Reforma do código em andamento (docs/reforma/ROADMAP.md). Continue daqui, sem perguntar.\n\n" + texto)


def gancho(acao):
    return {"hooks": [{"type": "command", "timeout": 60,
                       "command": f'python3 "$CLAUDE_PROJECT_DIR/scripts/reforma/lista.py" {acao}'}]}


def ligar(sim=True):
    AJUSTES.parent.mkdir(exist_ok=True)
    ajustes = json.loads(AJUSTES.read_text(encoding="utf-8")) if AJUSTES.is_file() else {}
    ganchos = ajustes.get("hooks", {})
    # Sai também a trava antiga (falta.py): aquela lista já terminou e o arquivo dela vai mudar de pasta.
    for nome in list(ganchos):
        ganchos[nome] = [g for g in ganchos[nome] if not re.search(r"reforma/lista\.py|falta\.py", json.dumps(g))]
        if not ganchos[nome]:
            del ganchos[nome]
    md = CLAUDE_MD.read_text(encoding="utf-8") if CLAUDE_MD.is_file() else ""
    for abre, fecha in (("<!-- reforma -->", "<!-- fim-reforma -->"), ("<!-- trabalho-direto -->", "<!-- fim-trabalho-direto -->")):
        md = re.sub(rf"\n*{abre}.*?{fecha}\n?", "\n", md, flags=re.S)
    if sim:
        ganchos.setdefault("Stop", []).append(gancho("trava"))
        ganchos.setdefault("SessionStart", []).append(gancho("retomar"))
        md = md.rstrip("\n") + "\n" + REGRA
    if ganchos:
        ajustes["hooks"] = ganchos
    else:
        ajustes.pop("hooks", None)
    AJUSTES.write_text(json.dumps(ajustes, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    if md.strip():
        CLAUDE_MD.write_text(md, encoding="utf-8")
    PAUSA.unlink(missing_ok=True)
    return ("Trava ligada. Feche o Claude Code, abra de novo e cole o comando do PROMPT-REFORMA.md." if sim else "Trava desligada.")


def pausar():
    PAUSA.parent.mkdir(exist_ok=True)
    PAUSA.touch()
    return "Pausado. Para voltar: python3 scripts/reforma/lista.py continuar"


def continuar():
    PAUSA.unlink(missing_ok=True)
    return "Trava de volta."


def principal():
    acao, *resto = sys.argv[1:] or ["resumo"]
    item = resto[0].upper() if resto else ""
    if acao in ("feito", "travado") and not item:
        sys.exit(f"Diga o item: python3 scripts/reforma/lista.py {acao} R20")
    if acao in ("trava", "retomar"):
        return trava() if acao == "trava" else retomar()
    acoes = {"resumo": lambda: resumo()[0], "feito": lambda: feito([r.upper() for r in resto]), "travado": lambda: travado(item), "ligar": ligar,
             "desligar": lambda: ligar(False), "pausar": pausar, "continuar": continuar}
    if acao not in acoes:
        sys.exit(__doc__)
    print(acoes[acao]())


if __name__ == "__main__":
    principal()
