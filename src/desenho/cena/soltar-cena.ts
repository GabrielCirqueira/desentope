// Devolve à placa de vídeo tudo que uma cena usava, quando outra entra no lugar dela.
import {
  InstancedMesh,
  Light,
  type Material,
  type Mesh,
  type Object3D,
  ShaderMaterial,
  Texture,
} from 'three';

function soltarMaterial(material: Material): void {
  const valores = Object.values(material) as unknown[];
  if (material instanceof ShaderMaterial)
    valores.push(...Object.values(material.uniforms).map((uniforme): unknown => uniforme.value));
  // Imagem que outra cena também usa volta sozinha para a placa no próximo desenho.
  for (const valor of valores) if (valor instanceof Texture) valor.dispose();
  material.dispose();
}

export function soltarCena(raiz: Object3D): void {
  raiz.traverse((objeto) => {
    const { geometry: geometria, material } = objeto as Partial<Mesh>;
    geometria?.dispose();
    if (material) for (const item of [material].flat()) soltarMaterial(item);
    if (objeto instanceof InstancedMesh || objeto instanceof Light) objeto.dispose();
  });
}
