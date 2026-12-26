// A malha repetida das folhas do rastelo.
import { InstancedMesh, Mesh, type Object3D, type Scene } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { DESENHO_DO_RASTELO } from '#configuracao/ferramentas/rastelo/folhas-no-rastelo';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { quantidadeDeRastelos } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

function primeiraMalha(origem: Object3D): Mesh | null {
  let achado: Mesh | null = null;
  origem.traverse((filho) => {
    if (!achado && filho instanceof Mesh) achado = filho;
  });
  return achado;
}

export function criarFolhas(
  cena: Scene,
  modelos: AcervoDeModelos,
  nome: NomeDoModelo,
): InstancedMesh | null {
  const origem = primeiraMalha(modelos.pegarModelo(nome));
  if (!origem) return null;
  const malha = new InstancedMesh(
    origem.geometry,
    origem.material,
    DESENHO_DO_RASTELO.folhasMaximas,
  );
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  return malha;
}

/** Quanto da carga não é folha, de 0 a 1. */
export function parteMisturada(estado: EstadoDoJogo): number {
  const total = quantidadeDeRastelos(estado);
  if (total === 0) return 0;
  let misturado = 0;
  for (const [area, quantidade] of estado.cargaDoRastelo.pecas.entries())
    if (dadosDe(estado).areas[area]?.id !== 'leaves') misturado += quantidade;
  return misturado / total;
}
