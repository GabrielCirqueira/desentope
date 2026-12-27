"""Põe nos modelos de gente e bichos do Ultra o atributo de textura (_detalhe), que veio faltando.

Uso, na raiz do projeto:  python3 art/detalhe/passa_detalhe.py NOVOS ANTIGOS SAIDA
_detalhe tem três números por ponta: a posição no desenho (x, y) e, em z, a camada mais a força.
A posição é a mesma conta dos modelos antigos: cada face olha para um eixo e usa os outros dois.
A camada vem do antigo, pela cor: o que era tecido, pelo ou pele continua sendo.
Só grava quando os seis passam na conferência. Precisa apenas de numpy.
"""
import json
import struct
import sys
from pathlib import Path

import numpy as np

NOMES = ["man", "baker", "kid", "grandma", "dog", "cat"]
DESENHOS_POR_METRO = 1.25
TIPOS = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
PARTES = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def ler(caminho):
    dados = caminho.read_bytes()
    tamanho = struct.unpack("<I", dados[12:16])[0]
    return json.loads(dados[20 : 20 + tamanho]), bytes(dados[28 + tamanho :])


def valores(j, corpo, indice):
    a = j["accessors"][indice]
    v = j["bufferViews"][a["bufferView"]]
    tipo = np.dtype(TIPOS[a["componentType"]])
    n = PARTES[a["type"]]
    passo = v.get("byteStride") or tipo.itemsize * n
    inicio = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.ndarray((a["count"], n), tipo, corpo, inicio, (passo, tipo.itemsize)).copy()


def partes(j):
    return {n["name"]: j["meshes"][n["mesh"]]["primitives"] for n in j["nodes"] if "mesh" in n}


def celula(uv):
    return (np.floor(uv[:, 1] * 16) * 16 + np.floor(uv[:, 0] * 16)).astype(int)


def camadas_do_antigo(j, corpo):
    """Para cada parte e cor, a camada que a maioria das pontas usa. A chave None é o modelo todo."""
    votos = {}
    for nome, primitivas in partes(j).items():
        for p in primitivas:
            cores = celula(valores(j, corpo, p["attributes"]["TEXCOORD_0"]))
            camadas = np.round(valores(j, corpo, p["attributes"]["_DETALHE"])[:, 2], 3)
            for cor, camada in zip(cores.tolist(), camadas.tolist()):
                for chave in ((nome, cor), (None, cor)):
                    conta = votos.setdefault(chave, {})
                    conta[camada] = conta.get(camada, 0) + 1
    return votos


def posicao_no_desenho(pontos, eixos):
    x, y, z = pontos.T
    u = np.where(eixos == 0, -z, x)
    v = np.where(eixos == 1, -z, y)
    return np.stack([u, v], 1) * DESENHOS_POR_METRO


class Corpo:
    def __init__(self):
        self.bytes, self.vistas, self.acessores = bytearray(), [], []

    def por(self, dados, tipo, modelo, alvo):
        largura = dados.dtype.itemsize * dados.shape[1]
        passo = largura + -largura % 4 if alvo == 34962 else largura
        bruto = np.zeros((len(dados), passo), "u1")
        bruto[:, :largura] = np.ascontiguousarray(dados).view("u1").reshape(len(dados), -1)
        self.bytes += b"\0" * (-len(self.bytes) % 4)
        vista = {"buffer": 0, "byteOffset": len(self.bytes), "byteLength": bruto.size, "target": alvo}
        if alvo == 34962:
            vista["byteStride"] = passo
        self.vistas.append(vista)
        self.bytes += bruto.tobytes()
        self.acessores.append({"bufferView": len(self.vistas) - 1, "count": len(dados), "type": tipo, **modelo})
        return len(self.acessores) - 1

    def por_imagem(self, dados):
        self.bytes += b"\0" * (-len(self.bytes) % 4)
        self.vistas.append({"buffer": 0, "byteOffset": len(self.bytes), "byteLength": len(dados)})
        self.bytes += dados
        return len(self.vistas) - 1


def passar(nome, novos, antigos):
    jn, cn = ler(novos / f"{nome}.glb")
    ja, ca = ler(antigos / f"{nome}.glb")
    novas, antigas = partes(jn), partes(ja)
    if set(novas) != set(antigas):
        raise SystemExit(f"{nome}: partes diferentes {set(novas) ^ set(antigas)}")
    votos, saida = camadas_do_antigo(ja, ca), Corpo()
    com_textura = total = 0
    sem_par = set()
    for parte, primitivas in novas.items():
        for p in primitivas:
            atributos = {k: (valores(jn, cn, v), jn["accessors"][v]) for k, v in p["attributes"].items()}
            pontos = atributos["POSITION"][0].astype(float)
            faces = valores(jn, cn, p["indices"]).reshape(-1, 3).astype(int)
            cores = celula(atributos["TEXCOORD_0"][0])
            normais = np.cross(pontos[faces[:, 1]] - pontos[faces[:, 0]], pontos[faces[:, 2]] - pontos[faces[:, 0]])
            eixos = np.repeat(np.abs(normais).argmax(1), 3)
            camadas = np.zeros(len(pontos))
            for cor in np.unique(cores).tolist():
                conta = votos.get((parte, cor)) or votos.get((None, cor))
                if conta is None:
                    sem_par.add(cor)
                    continue
                camadas[cores == cor] = max(conta, key=conta.get)
            # Uma face nunca mistura duas camadas: na dúvida, fica sem textura.
            camada = np.repeat(camadas[faces].min(1), 3)
            juntos = np.stack([faces.ravel(), eixos, (camada * 1000).astype(int)], 1)
            pontas, indices = np.unique(juntos, axis=0, return_inverse=True)
            origem = pontas[:, 0]
            detalhe = np.concatenate([posicao_no_desenho(pontos[origem], pontas[:, 1]), pontas[:, 2:] / 1000], 1)
            detalhe[pontas[:, 2] == 0] = 0
            for chave, (dados, acessor) in atributos.items():
                modelo = {k: acessor[k] for k in ("componentType", "normalized", "min", "max") if k in acessor}
                p["attributes"][chave] = saida.por(dados[origem], acessor["type"], modelo, 34962)
            p["attributes"]["_DETALHE"] = saida.por(detalhe.astype("<f4"), "VEC3", {"componentType": 5126}, 34962)
            curto = len(pontas) < 65535
            p["indices"] = saida.por(
                indices.reshape(-1, 1).astype("<u2" if curto else "<u4"), "SCALAR", {"componentType": 5123 if curto else 5125}, 34963
            )
            com_textura += int((camada[::3] > 0).sum())
            total += len(faces)
    if jn.get("animations") or jn.get("skins"):
        raise SystemExit(f"{nome}: tem animação ou osso, que este programa não copia. Nada foi gravado.")
    for imagem in jn.get("images", []):
        if "bufferView" in imagem:
            v = jn["bufferViews"][imagem["bufferView"]]
            imagem["bufferView"] = saida.por_imagem(cn[v.get("byteOffset", 0) :][: v["byteLength"]])
    faltam = set(antigas[next(iter(antigas))][0]["attributes"]) - set(novas[next(iter(novas))][0]["attributes"])
    if faltam:
        raise SystemExit(f"{nome}: ainda falta {faltam}. Nada foi gravado.")
    jn["bufferViews"], jn["accessors"] = saida.vistas, saida.acessores
    antes = sum(
        int((valores(ja, ca, p["attributes"]["_DETALHE"])[valores(ja, ca, p["indices"]).reshape(-1, 3)][:, :, 2].min(1) > 0).sum())
        for ps in antigas.values() for p in ps
    )
    tudo = sum(ja["accessors"][p["indices"]]["count"] // 3 for ps in antigas.values() for p in ps)
    print(f"{nome}: {total} triângulos, {100 * com_textura / total:.0f}% com textura (antigo {100 * antes / tudo:.0f}%), cores sem par {sorted(sem_par)}")
    return jn, saida.bytes


def gravar(caminho, j, corpo):
    corpo += b"\0" * (-len(corpo) % 4)
    j["buffers"] = [{"byteLength": len(corpo)}]
    texto = json.dumps(j, separators=(",", ":")).encode()
    texto += b" " * (-len(texto) % 4)
    caminho.write_bytes(
        struct.pack("<4sII", b"glTF", 2, 28 + len(texto) + len(corpo))
        + struct.pack("<I4s", len(texto), b"JSON") + texto
        + struct.pack("<I4s", len(corpo), b"BIN\0") + bytes(corpo)
    )


if __name__ == "__main__":
    novos, antigos, destino = map(Path, sys.argv[1:4])
    prontos = {nome: passar(nome, novos, antigos) for nome in NOMES}
    for nome, (j, corpo) in prontos.items():
        gravar(destino / f"{nome}.glb", j, corpo)
    print("seis modelos gravados em", destino)
