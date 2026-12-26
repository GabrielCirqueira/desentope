"""Calcula uma vez a luz da praça parada: a sombra de contato por vértice e um mapa do chão.

Grava public/baked/light.json (índice) e light.bin (um byte por vértice e o mapa do chão). O jogo
só lê: nada disso é recalculado por quadro. Rode `make luz` quando o mapa ou um modelo mudar.

Os vértices seguem a ordem do .glb, que é a mesma em que o jogo carrega cada malha.
Referência: art/prototipo-leve/bake.py.
"""

import hashlib
import json
import math
import struct
import sys
import time
from pathlib import Path

import numpy as np
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
from scipy.ndimage import gaussian_filter

ROOT = Path(__file__).resolve().parent.parent
LAYOUTS = ROOT / "src/configuracao/regioes/mapas"
# Cada região tem o mapa dela. A praça grava também o lixo solto e a mão; as outras reaproveitam.
REGION_MAPS = {
    "plaza": ("plaza-base.json", "light"),
    "market": ("region-market.json", "light-market"),
    "park": ("region-park.json", "light-park"),
}
OUT = ROOT / "public/baked"
FOLDERS = ("models", "models-light")

# Cenário: quantos raios, até onde procuram vizinho (m) e o mais escuro que um vértice pode ficar.
SCENERY = {"rays": 28, "far": 2.6, "low": 0.3}
# Lixo e mão: cada modelo sozinho sobre um chão.
LOOSE = {"rays": 28, "far": 0.9, "low": 0.25}
LOOSE_FOLDERS = ("trash", "big", "piles", "dirt", "drains")
LOOSE_EXTRA = ("tools/hand",)
FLOOR = {"size": 512, "meters": 60.0, "rays": 64, "far": 3.5, "low": 0.22, "blur": 0.8}
SIDEWALK_METERS = 0.6
# Letras do mapa que não são piso baixo (as mesmas de src/configuracao/regioes/mapa.ts).
NOT_LOW = "#TRr "

COMPONENT = {5126: "f4", 5123: "u2", 5125: "u4", 5121: "u1", 5120: "i1", 5122: "i2"}
WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

rng = np.random.default_rng(1)


def node_matrix(node):
    if "matrix" in node:
        return np.array(node["matrix"]).reshape(4, 4).T
    x, y, z, w = node.get("rotation", [0, 0, 0, 1])
    rotation = np.array(
        [
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ]
    )
    matrix = np.eye(4)
    matrix[:3, :3] = rotation * np.array(node.get("scale", [1, 1, 1]))
    matrix[:3, 3] = node.get("translation", [0, 0, 0])
    return matrix


def load(folder, name):
    """As malhas do modelo, na ordem em que o GLTFLoader as cria: (posição, normal, índices)."""
    data = (ROOT / "public" / folder / f"{name}.glb").read_bytes()
    length = struct.unpack("<I", data[12:16])[0]
    gltf = json.loads(data[20 : 20 + length])
    binary = data[28 + length :]

    def read(index):
        accessor = gltf["accessors"][index]
        view = gltf["bufferViews"][accessor["bufferView"]]
        kind = COMPONENT[accessor["componentType"]]
        width = WIDTH[accessor["type"]]
        offset = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
        size = np.dtype(kind).itemsize
        stride = view.get("byteStride", 0) or size * width
        shape = (accessor["count"], width)
        values = np.ndarray(shape, "<" + kind, binary, offset, (stride, size)).astype(float)
        if accessor.get("normalized"):
            values /= np.iinfo(kind).max
        return values

    meshes = []

    def visit(index, parent):
        node = gltf["nodes"][index]
        world = parent @ node_matrix(node)
        if "mesh" in node:
            for primitive in gltf["meshes"][node["mesh"]]["primitives"]:
                attributes = primitive["attributes"]
                positions = read(attributes["POSITION"]) @ world[:3, :3].T + world[:3, 3]
                normals = read(attributes["NORMAL"]) @ world[:3, :3].T
                normals /= np.maximum(1e-9, np.linalg.norm(normals, axis=1, keepdims=True))
                indices = read(primitive["indices"]).ravel().astype(int)
                meshes.append((positions, normals, indices))
        for child in node.get("children", []):
            visit(child, world)

    for root in gltf["scenes"][gltf.get("scene", 0)]["nodes"]:
        visit(root, np.eye(4))
    return meshes


def make_scene(triangles):
    scene = rtcore_scene.EmbreeScene()
    TriangleMesh(scene, triangles.astype("f4"))
    return scene


def openness(scene, positions, normals, rays, far):
    """De 0 (tampado) a 1 (aberto): até onde cada ponto enxerga, em meia esfera."""
    total = np.zeros(len(positions))
    helper = np.where(np.abs(normals[:, [1]]) < 0.9, [[0, 1, 0]], [[1, 0, 0]])
    tangent = np.cross(normals, helper)
    tangent /= np.linalg.norm(tangent, axis=1, keepdims=True) + 1e-9
    bitangent = np.cross(normals, tangent)
    origins = (positions + normals * 0.012).astype("f4")
    limits = np.full(len(positions), far, "f4")
    for k in range(rays):
        u, v = (k + 0.5) / rays, (k * 0.618034) % 1
        angle = 2 * np.pi * ((v + rng.random(len(positions)) * 0.15) % 1)
        radius = np.sqrt(u)
        direction = (
            tangent * (radius * np.cos(angle))[:, None]
            + bitangent * (radius * np.sin(angle))[:, None]
            + normals * np.sqrt(1 - u)
        )
        hit = scene.run(origins, direction.astype("f4"), query="DISTANCE", dists=limits.copy())
        total += np.clip(hit / far, 0, 1) ** 0.6
    return total / rays


def vertex_light(scene, mesh, settings):
    """Um byte por vértice. Mede um pouco para dentro do triângulo: no canto, a peça vizinha
    encosta e o vértice sairia preto."""
    positions, normals, indices = mesh
    triangles = indices.reshape(-1, 3)
    centers = positions[triangles].mean(1)
    total = np.zeros(len(positions))
    count = np.zeros(len(positions))
    for corner in range(3):
        vertex = triangles[:, corner]
        point = positions[vertex] * 0.62 + centers * 0.38
        light = openness(scene, point, normals[vertex], settings["rays"], settings["far"])
        np.add.at(total, vertex, light)
        np.add.at(count, vertex, 1)
    low = settings["low"]
    value = low + (1 - low) * total / np.maximum(count, 1)
    return np.round(np.clip(value, 0, 1) * 255).astype("u1")


class Blob:
    def __init__(self):
        self.data = bytearray()

    def add(self, values):
        """Guarda os bytes e devolve [onde começa, quantos são]."""
        start = len(self.data)
        self.data += values.tobytes()
        return [start, int(values.size)]


def place(mesh, position, rotation):
    positions, normals, indices = mesh
    c, s = math.cos(rotation), math.sin(rotation)
    turn = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return positions @ turn.T + position, normals @ turn.T, indices


def bake_scenery(folder, items, blob):
    """A luz de cada peça do mapa, na ordem do mapa: o vizinho muda o resultado."""
    cache = {}
    placed = []
    for item in items:
        name = item["model"]
        if name not in cache:
            cache[name] = load(folder, name)
        placed.append([place(m, item["position"], item["rotationY"]) for m in cache[name]])
    scene = make_scene(np.concatenate([p[i.reshape(-1, 3)] for l in placed for p, _, i in l]))
    baked = [[blob.add(vertex_light(scene, m, SCENERY)) for m in meshes] for meshes in placed]
    return baked, scene


def loose_names():
    base = ROOT / "public/models"
    names = [f"{f}/{p.stem}" for f in LOOSE_FOLDERS for p in sorted((base / f).glob("*.glb"))]
    return names + list(LOOSE_EXTRA)


def bake_loose(folder, blob):
    ground = np.array(
        [[[-9, 0, -9], [9, 0, 9], [9, 0, -9]], [[-9, 0, -9], [-9, 0, 9], [9, 0, 9]]], float
    )
    baked = {}
    for name in loose_names():
        meshes = load(folder, name)
        # A mão fica no ar: o chão dela vai para longe.
        floor = ground - [0, 50 if name in LOOSE_EXTRA else 0.01, 0]
        parts = [p[i.reshape(-1, 3)] for p, _, i in meshes]
        scene = make_scene(np.concatenate([*parts, floor]))
        baked[name] = [blob.add(vertex_light(scene, m, LOOSE)) for m in meshes]
    return baked


def low_area(layout):
    """O retângulo do piso baixo, como em getLowArea (src/configuracao/regioes/mapa.ts)."""
    rows = layout["map"]
    columns = max(len(row) for row in rows)
    cells = [(i, j) for j, r in enumerate(rows) for i, c in enumerate(r) if c not in NOT_LOW]
    grid = layout["gridMeters"]
    xs = [(i - (columns - 1) / 2) * grid for i, _ in cells]
    zs = [(j - (len(rows) - 1) / 2) * grid for _, j in cells]
    half = grid / 2
    return min(xs) - half, max(xs) + half, min(zs) - half, max(zs) + half


def bake_floor(layout, scene, blob):
    """Mapa visto de cima da sombra de contato no chão (piso baixo e calçada)."""
    size, meters = FLOOR["size"], FLOOR["meters"]
    min_x, max_x, min_z, max_z = low_area(layout)
    left = (min_x + max_x) / 2 - meters / 2
    back = (min_z + max_z) / 2 - meters / 2
    steps = (np.arange(size) + 0.5) / size * meters
    x, z = np.meshgrid(left + steps, back + steps)
    low = (x > min_x) & (x < max_x) & (z > min_z) & (z < max_z)
    base = np.where(low, 0.0, SIDEWALK_METERS)
    top = np.where(low, 0.35, SIDEWALK_METERS + 0.35)
    origins = np.stack([x, top, z], -1).reshape(-1, 3).astype("f4")
    down = np.tile(np.array([[0, -1, 0]], "f4"), (len(origins), 1))
    limits = np.full(len(origins), 1.2, "f4")
    hit = scene.run(origins, down, query="DISTANCE", dists=limits).reshape(size, size)
    height = np.where(hit < 1.1, top - hit, base)
    height = np.where(np.abs(height - base) < 0.12, height, base)
    points = np.stack([x, height + 0.012, z], -1).reshape(-1, 3)
    up = np.tile([[0, 1.0, 0]], (len(points), 1))
    light = openness(scene, points, up, FLOOR["rays"], FLOOR["far"]).reshape(size, size)
    light = FLOOR["low"] + (1 - FLOOR["low"]) * gaussian_filter(light, FLOOR["blur"])
    offset, _ = blob.add(np.round(np.clip(light, 0, 1) * 255).astype("u1"))
    return {"offset": offset, "size": size, "minX": left, "minZ": back, "meters": meters}


def main():
    start = time.time()
    region = sys.argv[1] if len(sys.argv) > 1 else "plaza"
    map_name, out_name = REGION_MAPS[region]
    source = (LAYOUTS / map_name).read_bytes()
    layout = json.loads(source)
    blob = Blob()
    index = {"version": 1, "mapSha256": hashlib.sha256(source).hexdigest()}
    index["items"] = {}
    index["models"] = {}
    scenes = {}
    for folder in FOLDERS:
        index["items"][folder], scenes[folder] = bake_scenery(folder, layout["items"], blob)
        print(f"{folder}: cenário pronto, {time.time() - start:.0f} s", flush=True)
        if region == "plaza":
            index["models"][folder] = bake_loose(folder, blob)
            print(f"{folder}: lixo pronto, {time.time() - start:.0f} s", flush=True)
        else:
            index["models"][folder] = {}
    index["floor"] = bake_floor(layout, scenes["models-light"], blob)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{out_name}.bin").write_bytes(blob.data)
    (OUT / f"{out_name}.json").write_text(json.dumps(index, separators=(",", ":")))
    print(f"{len(blob.data) / 1e6:.1f} MB em public/baked, {time.time() - start:.0f} s")


if __name__ == "__main__":
    main()
