// O manto: a malha que dá altura à lama, fina em volta de quem joga e larga no resto da região.
import { type BufferGeometry, Mesh, type Scene, Vector2 } from 'three';
import { MANTO } from '#configuracao/lodo/aparencia-da-lama';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarAlturasDoTerreno } from '#desenho/lodo/lama/alturas-do-terreno';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { criarMantoDeLonge } from '#desenho/lodo/lama/manto-de-longe';
import { criarMaterialDaLama } from '#desenho/lodo/lama/material-da-lama';
import { criarGeometria, type Retangulo } from '#desenho/lodo/lama/quadriculado';
import { FRAGMENTO, FRAGMENTO_LEVE, VERTICE } from '#desenho/lodo/lama/sombreador-do-manto';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const quadradoDe = (metade: number): Retangulo => [-metade, metade, -metade, metade];
export function criarMantoDeLama(cena: Scene, modelos: AcervoDeModelos, ajuste: AjusteDaQualidade) {
  const espacoEmMetros = ajuste.malhaDaLamaEmMetros;
  const leve = espacoEmMetros === 0;
  const terreno = criarAlturasDoTerreno();
  UNIFORMES_DO_LODO.uTerreno.value = terreno.textura;
  const meioDaFina = new Vector2();
  const material = criarMaterialDaLama(leve, modelos, {
    vertice: VERTICE,
    fragmento: leve ? FRAGMENTO_LEVE : FRAGMENTO,
    valores: { uMeioDaFina: { value: meioDaFina } },
  });
  material.transparent = leve;
  material.depthWrite = !leve;
  const acrescentar = (geometria: BufferGeometry): Mesh => {
    const malha = new Mesh(geometria, material);
    malha.receiveShadow = true;
    // Antes do piso, para a placa não pintar duas vezes o que a lama cobre. No Leve, depois da água.
    malha.renderOrder = leve ? 2 : -1;
    malha.layers.set(DESENHO.semReflexoArea);
    cena.add(malha);
    return malha;
  };
  // A fina segue a pessoa. No Leve só existe a folha lisa.
  const perto = acrescentar(
    leve
      ? criarGeometria(quadradoDe(MANTO.alcanceDaFolhaEmMetros), 1, 2)
      : criarGeometria(quadradoDe(MANTO.metros / 2), Math.round(MANTO.metros / espacoEmMetros), 0),
  );
  perto.frustumCulled = false;
  const longe = leve ? null : criarMantoDeLonge(acrescentar);
  return {
    atualizar(estado: EstadoDoJogo): void {
      terreno.mostrar(dadosDe(estado).terreno);
      if (leve) return;
      // Anda em passos do próprio tamanho: cada ponto cai sempre no mesmo lugar, e a malha não treme.
      const encaixar = (metros: number) => Math.round(metros / espacoEmMetros) * espacoEmMetros;
      meioDaFina.set(encaixar(estado.jogador.x), encaixar(estado.jogador.z));
      perto.position.set(meioDaFina.x, 0, meioDaFina.y);
      longe?.atualizar(estado.lodo, meioDaFina);
    },
  };
}
