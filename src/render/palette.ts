import {
  type Material,
  Mesh,
  MeshStandardMaterial,
  NearestFilter,
  type Object3D,
  type Texture,
} from 'three';

// Cada arquivo traz uma cópia da paleta. Fica a primeira; as demais são liberadas.
export interface Palette {
  apply(model: Object3D): void;
  dispose(): void;
}

function texturesOf(material: MeshStandardMaterial): Texture[] {
  const maps = [material.map, material.roughnessMap, material.metalnessMap, material.emissiveMap];
  return [...new Set(maps.filter((map) => map !== null))];
}

function prepare(material: MeshStandardMaterial): void {
  for (const texture of texturesOf(material)) {
    // Sem isto, as cores vazam entre os quadradinhos da paleta.
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
  }
}

function discard(material: MeshStandardMaterial, keep: MeshStandardMaterial): void {
  const kept = new Set(texturesOf(keep));
  for (const texture of texturesOf(material)) {
    if (kept.has(texture)) continue;
    texture.dispose();
    if (texture.image instanceof ImageBitmap) texture.image.close();
  }
  material.dispose();
}

export function createPalette(): Palette {
  const shared = new Map<string, MeshStandardMaterial>();

  const pick = (material: Material): Material => {
    if (!(material instanceof MeshStandardMaterial)) return material;
    const key = material.name === 'glass' ? 'glass' : 'palette';
    const current = shared.get(key);
    if (!current) {
      prepare(material);
      shared.set(key, material);
      return material;
    }
    if (current !== material) discard(material, current);
    return current;
  };

  return {
    apply(model) {
      model.traverse((object) => {
        if (object instanceof Mesh && !Array.isArray(object.material)) {
          object.material = pick(object.material);
        }
      });
    },
    dispose() {
      for (const material of shared.values()) {
        for (const texture of texturesOf(material)) texture.dispose();
        material.dispose();
      }
      shared.clear();
    },
  };
}
