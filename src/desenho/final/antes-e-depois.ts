// Antes e depois: a praça desenhada duas vezes do ponto do começo, com todo o lodo e sem nenhum.
// Não guarda foto em lugar nenhum: desenha na hora de mostrar o resultado.

import { PerspectiveCamera, type Scene, type WebGLRenderer } from 'three';
import { DESENHO_DO_FINAL } from '#configuracao/final/cena-final';
import { ABERTURA } from '#configuracao/jogador/camera';
import { TOM_DO_LODO } from '#configuracao/regioes/aparencia-das-regioes';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { lodoDaPrevia } from '#desenho/lodo/lodo';
import { UNIFORMES_DA_REABERTURA } from '#desenho/praca/copas-que-voltam';

export interface Comparacao {
  antes: string;
  depois: string;
}

export function fotografarComparacao(
  desenhista: WebGLRenderer,
  cena: Scene,
  definirAgua: (metros: number) => void,
  refletir: (cena: Scene, camera: PerspectiveCamera) => void,
  regiao: IdDaRegiao,
): Comparacao {
  const canvas = desenhista.domElement;
  const camera = new PerspectiveCamera(42, canvas.width / canvas.height, 0.5, 500);
  camera.position.set(...ABERTURA.from);
  camera.lookAt(...ABERTURA.alvo);
  camera.layers.enableAll();

  const foto = (sujo: boolean): string => {
    const restaurar = lodoDaPrevia(sujo);
    const tom = UNIFORMES_DO_LODO.uSludgeTint.value;
    const mostrado = [tom.x, tom.y, tom.z] as const;
    tom.set(...TOM_DO_LODO[regiao]);
    UNIFORMES_DA_REABERTURA.uAlive.value.fill(sujo ? 0 : 1);
    // O depois é depois de tudo: a água já escoou.
    definirAgua(sujo && regiao !== 'park' ? BASE_DA_PRACA.aguaEmMetros : 0);
    refletir(cena, camera);
    desenhista.clear();
    desenhista.render(cena, camera);
    // Lido na mesma tarefa do desenho: depois dela a placa pode apagar a tela.
    const imagem = canvas.toDataURL('image/jpeg', 0.85);
    restaurar();
    tom.set(...mostrado);
    return imagem;
  };

  // De tão alto, a névoa de sempre lavaria a foto: ela fica só na cidade em volta.
  const neblina = cena.fog as { near: number; far: number } | null;
  const alcance = neblina ? { near: neblina.near, far: neblina.far } : null;
  if (neblina) Object.assign(neblina, DESENHO_DO_FINAL.neblinaDaFoto);
  const images = { antes: foto(true), depois: foto(false) };
  if (neblina && alcance) Object.assign(neblina, alcance);
  return images;
}
