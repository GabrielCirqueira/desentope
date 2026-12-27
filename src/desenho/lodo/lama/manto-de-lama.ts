// O manto: a malha fina que dá altura à lama em volta de quem joga, e a folha lisa por cima da água.
import { BufferAttribute, BufferGeometry, Mesh, type Scene } from 'three';
import { MANTO } from '#configuracao/lodo/aparencia-da-lama';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarAlturasDoTerreno } from '#desenho/lodo/lama/alturas-do-terreno';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { criarMaterialDaLama } from '#desenho/lodo/lama/material-da-lama';
import { FRAGMENTO, FRAGMENTO_LEVE, VERTICE } from '#desenho/lodo/lama/sombreador-do-manto';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Um quadriculado em pé de igual com o chão, de `x0` a `x1`; `folha` vai na altura. */
function acrescentarQuadriculado(
  pontos: number[],
  faces: number[],
  [x0, x1, z0, z1]: readonly [number, number, number, number],
  partes: number,
  folha: number,
): void {
  const primeiro = pontos.length / 3;
  for (let j = 0; j <= partes; j++)
    for (let i = 0; i <= partes; i++)
      pontos.push(x0 + ((x1 - x0) * i) / partes, folha, z0 + ((z1 - z0) * j) / partes);
  for (let j = 0; j < partes; j++)
    for (let i = 0; i < partes; i++) {
      const a = primeiro + j * (partes + 1) + i;
      const b = a + partes + 1;
      faces.push(a, b, a + 1, a + 1, b, b + 1);
    }
}

/** No meio a malha fina; em volta, quatro folhas grandes. Sem malha fina, uma folha só. */
function criarGeometria(espacoEmMetros: number): BufferGeometry {
  const pontos: number[] = [];
  const faces: number[] = [];
  const meio = espacoEmMetros > 0 ? MANTO.metros / 2 : 0;
  const fim = MANTO.alcanceDaFolhaEmMetros;
  if (meio > 0) {
    const partes = Math.round(MANTO.metros / espacoEmMetros);
    acrescentarQuadriculado(pontos, faces, [-meio, meio, -meio, meio], partes, 0);
  }
  acrescentarQuadriculado(pontos, faces, [-fim, fim, -fim, -meio], 1, 1);
  acrescentarQuadriculado(pontos, faces, [-fim, fim, meio, fim], 1, 1);
  if (meio > 0) {
    acrescentarQuadriculado(pontos, faces, [-fim, -meio, -meio, meio], 1, 1);
    acrescentarQuadriculado(pontos, faces, [meio, fim, -meio, meio], 1, 1);
  }
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new BufferAttribute(new Float32Array(pontos), 3));
  geometria.setIndex(new BufferAttribute(new Uint32Array(faces), 1));
  return geometria;
}

export function criarMantoDeLama(cena: Scene, modelos: AcervoDeModelos, espacoEmMetros: number) {
  const leve = espacoEmMetros === 0;
  const terreno = criarAlturasDoTerreno();
  UNIFORMES_DO_LODO.uTerreno.value = terreno.textura;
  const material = criarMaterialDaLama(leve, modelos, {
    vertice: VERTICE,
    fragmento: leve ? FRAGMENTO_LEVE : FRAGMENTO,
    valores: {},
  });
  material.transparent = leve;
  material.depthWrite = !leve;
  const malha = new Mesh(criarGeometria(espacoEmMetros), material);
  malha.frustumCulled = false;
  malha.receiveShadow = true;
  // Antes do piso, para a placa não pintar duas vezes o que a lama cobre. No Leve, depois da água.
  malha.renderOrder = leve ? 2 : -1;
  malha.layers.set(DESENHO.semReflexoArea);
  cena.add(malha);
  return {
    atualizar(estado: EstadoDoJogo): void {
      terreno.mostrar(dadosDe(estado).terreno);
      if (leve) return;
      // Anda em passos do próprio tamanho: cada ponto cai sempre no mesmo lugar, e a malha não treme.
      const encaixar = (metros: number) => Math.round(metros / espacoEmMetros) * espacoEmMetros;
      malha.position.set(encaixar(estado.jogador.x), 0, encaixar(estado.jogador.z));
    },
  };
}
