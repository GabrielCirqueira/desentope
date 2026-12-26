"""O que as ferramentas de arrumação dividem: achar arquivos, ler TypeScript e falar com o servidor do tsc.

Nada de biblioteca nova: o servidor (`tsc --lsp`) já vem no TypeScript 7 do projeto.
"""
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import quote, unquote

RAIZ = Path(__file__).resolve().parent.parent.parent
REFERENCIA = RAIZ / "docs/referencia"
LISTAS = RAIZ / "scripts/arrumacao"
FORA = {"node_modules", "dist", "dist-linux", ".git", "art", "arte", "coverage", ".claude"}
CAMADAS = ("configuracao", "regras", "desenho", "interface", "som", "entrada", "textos", "plataforma", "aplicacao")


def arquivos(*bases, tipos=(".ts",)):
    """Os arquivos destes tipos dentro das pastas (ou os próprios arquivos), em ordem."""
    achados = []
    for base in bases or ("src", "scripts", "tests", "testes"):
        caminho = RAIZ / base
        if caminho.is_file():
            achados.append(caminho)
        elif caminho.is_dir():
            achados += [a for a in caminho.rglob("*") if a.suffix in tipos and a.is_file()
                        and not FORA & set(a.relative_to(RAIZ).parts)]
    return sorted(set(achados))


def nome(caminho):
    return Path(caminho).relative_to(RAIZ).as_posix()


REGEX_DEPOIS = set("(,=:[!&|?{};+-*%~^<>") | {""}
PALAVRA = re.compile(r"[A-Za-z_$][\w$]*")
CHAVES_ANTES_DE_REGEX = {"return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do"}


def ler_ts(texto):
    """Separa os nomes dos textos. Devolve [(nome, posição)] e [(texto entre aspas, posição)]."""
    nomes, textos = [], []
    i, fim, antes, palavra, pilha = 0, len(texto), "", "", []
    while i < fim:
        c = texto[i]
        if c.isspace():
            i += 1
            continue
        if texto.startswith("//", i):
            i = texto.find("\n", i)
            i = fim if i < 0 else i
            continue
        if texto.startswith("/*", i):
            i = texto.find("*/", i) + 2
            continue
        if c in "'\"":
            j = i + 1
            while j < fim and texto[j] != c:
                j += 2 if texto[j] == "\\" else 1
            textos.append((texto[i + 1:j], i + 1))
            i, antes, palavra = j + 1, "a", ""
            continue
        if c == "`" or (c == "}" and pilha and pilha[-1] == 0):
            if c == "}":
                pilha.pop()
            j = i + 1
            while j < fim and texto[j] != "`" and not texto.startswith("${", j):
                j += 2 if texto[j] == "\\" else 1
            textos.append((texto[i + 1:j], i + 1))
            if texto.startswith("${", j):
                pilha.append(0)
                i, antes, palavra = j + 2, "{", ""
            else:
                i, antes, palavra = j + 1, "a", ""
            continue
        if c == "/" and (antes in REGEX_DEPOIS or palavra in CHAVES_ANTES_DE_REGEX):
            j, classe = i + 1, False
            while j < fim and (texto[j] != "/" or classe) and texto[j] != "\n":
                if texto[j] == "\\":
                    j += 1
                elif texto[j] == "[":
                    classe = True
                elif texto[j] == "]":
                    classe = False
                j += 1
            j += 1
            while j < fim and texto[j].isalpha():
                j += 1
            i, antes, palavra = j, "a", ""
            continue
        m = PALAVRA.match(texto, i)
        if m:
            nomes.append((m.group(), i))
            i, antes, palavra = m.end(), "a", m.group()
            continue
        if c.isdigit():
            m = re.compile(r"[\w.]+").match(texto, i)
            i, antes, palavra = m.end(), "a", ""
            continue
        if pilha and c in "{}":
            pilha[-1] += 1 if c == "{" else -1
        antes, palavra = c, ""
        i += 1
    return nomes, textos


def partes(identificador):
    """`createInstancePool` vira [create, instance, pool]; `LEVEL_RINGS` vira [level, rings]."""
    return [p.lower() for p in re.findall(r"[A-Z]+(?![a-z])|[A-Z]?[a-z]+", identificador)]


class Servidor:
    """O servidor do TypeScript. Guarda os textos na memória: nada vai ao disco até `gravar`."""

    def __init__(self):
        exe = RAIZ / "node_modules/.bin/tsc"
        self.processo = subprocess.Popen([str(exe), "--lsp", "--stdio"], cwd=RAIZ, stdin=subprocess.PIPE,
                                         stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        self.numero, self.textos, self.versao, self.mexidos = 0, {}, {}, set()
        uri = self.uri(RAIZ)
        self.pedir("initialize", {"processId": None, "rootUri": uri, "workspaceFolders": [{"uri": uri, "name": "jogo"}],
                                  "capabilities": {"textDocument": {"definition": {"linkSupport": False}}}})
        self.avisar("initialized", {})

    @staticmethod
    def uri(caminho):
        return "file://" + quote(str(caminho))

    def enviar(self, mensagem):
        corpo = json.dumps(mensagem).encode()
        self.processo.stdin.write(b"Content-Length: %d\r\n\r\n" % len(corpo) + corpo)
        self.processo.stdin.flush()

    def receber(self):
        tamanho = 0
        while True:
            linha = self.processo.stdout.readline()
            if not linha:
                raise SystemExit("O servidor do TypeScript parou. Rode `npm run types` para ver o motivo.")
            if linha == b"\r\n":
                return json.loads(self.processo.stdout.read(tamanho))
            if linha.lower().startswith(b"content-length"):
                tamanho = int(linha.split(b":")[1])

    def avisar(self, metodo, dados):
        self.enviar({"jsonrpc": "2.0", "method": metodo, "params": dados})

    def pedir(self, metodo, dados):
        self.numero += 1
        numero = self.numero
        self.enviar({"jsonrpc": "2.0", "id": numero, "method": metodo, "params": dados})
        while True:
            m = self.receber()
            if "method" in m:
                if "id" in m:
                    itens = m.get("params", {}).get("items") if m["method"] == "workspace/configuration" else None
                    self.enviar({"jsonrpc": "2.0", "id": m["id"], "result": [None] * len(itens) if itens else None})
                continue
            if m.get("id") == numero:
                if "error" in m:
                    raise ValueError(m["error"].get("message", "erro do servidor"))
                return m.get("result")

    def abrir(self, caminho):
        caminho = Path(caminho)
        if caminho not in self.textos:
            self.textos[caminho] = caminho.read_text(encoding="utf-8")
            self.versao[caminho] = 1
            self.avisar("textDocument/didOpen", {"textDocument": {"uri": self.uri(caminho), "languageId": "typescript",
                                                                  "version": 1, "text": self.textos[caminho]}})
        return self.textos[caminho]

    def trocar(self, caminho, texto):
        self.abrir(caminho)
        self.textos[caminho] = texto
        self.versao[caminho] += 1
        self.mexidos.add(caminho)
        self.avisar("textDocument/didChange", {"textDocument": {"uri": self.uri(caminho), "version": self.versao[caminho]},
                                               "contentChanges": [{"text": texto}]})

    def gravar(self):
        for caminho in self.mexidos:
            caminho.write_text(self.textos[caminho], encoding="utf-8")
        return len(self.mexidos)

    # O servidor conta linha e coluna em UTF-16; aqui tudo é posição no texto.
    @staticmethod
    def lugar(texto, posicao):
        linha = texto.count("\n", 0, posicao)
        comeco = texto.rfind("\n", 0, posicao) + 1
        return {"line": linha, "character": len(texto[comeco:posicao].encode("utf-16-le")) // 2}

    @staticmethod
    def posicao(texto, lugar):
        comeco = 0
        for _ in range(lugar["line"]):
            comeco = texto.index("\n", comeco) + 1
        fim = texto.find("\n", comeco)
        linha = texto[comeco:fim if fim >= 0 else len(texto)]
        return comeco + len(linha.encode("utf-16-le")[:lugar["character"] * 2].decode("utf-16-le"))

    def dados(self, caminho, posicao):
        return {"textDocument": {"uri": self.uri(caminho)}, "position": self.lugar(self.abrir(caminho), posicao)}

    @staticmethod
    def caminho(uri):
        return Path(unquote(uri.removeprefix("file://")))

    def definicoes(self, caminho, posicao):
        achado = self.pedir("textDocument/definition", self.dados(caminho, posicao)) or []
        achado = achado if isinstance(achado, list) else [achado]
        saida = []
        for a in achado:
            alvo = self.caminho(a["uri"])
            if alvo.is_relative_to(RAIZ) and "node_modules" not in alvo.parts and alvo.suffix == ".ts":
                saida.append((alvo, self.posicao(self.abrir(alvo), a["range"]["start"])))
            else:
                saida.append((alvo, -1))
        return saida

    def e_campo(self, caminho, posicao):
        """Campo de objeto pode ser lido por texto (`dados['money']`); variável, função e tipo, não."""
        r = self.pedir("textDocument/hover", self.dados(caminho, posicao)) or {}
        return "(property)" in json.dumps(r.get("contents", "")) or "(enum member)" in json.dumps(r.get("contents", ""))

    def referencias(self, caminho, posicao):
        pedido = {**self.dados(caminho, posicao), "context": {"includeDeclaration": True}}
        return len(self.pedir("textDocument/references", pedido) or [])

    def renomear(self, caminho, posicao, novo):
        """As trocas por arquivo: {caminho: [(começo, fim, texto)]}."""
        r = self.pedir("textDocument/rename", {**self.dados(caminho, posicao), "newName": novo}) or {}
        trocas = dict(r.get("changes") or {})
        for d in r.get("documentChanges") or []:
            trocas.setdefault(d["textDocument"]["uri"], []).extend(d["edits"])
        saida = {}
        for uri, lista in trocas.items():
            alvo = self.caminho(uri)
            texto = self.abrir(alvo)
            saida[alvo] = sorted((self.posicao(texto, e["range"]["start"]), self.posicao(texto, e["range"]["end"]), e["newText"])
                                 for e in lista)
        return saida

    def fechar(self):
        self.processo.kill()
