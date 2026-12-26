// Uma criança em cada brinquedo montado, mexendo junto com ele, quando o parque está meio limpo.
import type { Group, Object3D } from 'three';
import { DESENHO_DOS_MORADORES } from '#configuracao/moradores/moradores-na-tela';
import { MOVIMENTO_DO_BRINQUEDO } from '#configuracao/parque/movimento-dos-brinquedos';
import { CRIANCAS_BRINCANDO } from '#configuracao/parque/vida-do-parque';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  deslizarCaminho,
  elevacaoDaGangorra,
  golpearAngulo,
  mundoDoBrinquedo,
  regraDoBrinquedo,
} from '#regras/parque/movimento-dos-brinquedos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const { swing: golpe, seesaw: gangorra, slide: deslize } = MOVIMENTO_DO_BRINQUEDO;

interface Pose {
  x: number;
  y: number;
  z: number;
  inclinar: number;
  sentando: boolean;
}

/** Onde a criança está em cada brinquedo, nas medidas do modelo. */
const PARTIDA: Record<string, ((segundos: number) => Pose) | undefined> = {
  [golpe.id]: (segundos) => {
    const angulo = golpearAngulo(segundos);
    const assento = golpe.pivoEmMetros - golpe.cordaEmMetros * Math.cos(angulo);
    const z = golpe.cordaEmMetros * Math.sin(angulo);
    return {
      x: -golpe.xDoAssento,
      y: assento - CRIANCAS_BRINCANDO.quadrilEmMetros,
      z,
      inclinar: -angulo,
      sentando: true,
    };
  },
  [gangorra.id]: (segundos) => {
    const y =
      CRIANCAS_BRINCANDO.assentoDaGangorraEmMetros -
      CRIANCAS_BRINCANDO.quadrilEmMetros -
      elevacaoDaGangorra(segundos);
    return { x: -gangorra.xDoAssento, y, z: 0, inclinar: 0, sentando: true };
  },
  // Sobe a escada em pé e desce a rampa sentada.
  [deslize.id]: (segundos) => {
    const lugar = segundos % CRIANCAS_BRINCANDO.intervaloDoDeslizeEmSegundos;
    const [z, olho] = deslizarCaminho(lugar);
    const sentando = lugar >= deslize.subidaEmSegundos;
    const queda = sentando
      ? CRIANCAS_BRINCANDO.quedaDaSentadaDoDeslizeEmMetros
      : CRIANCAS_BRINCANDO.pesDoDeslizeEmMetros;
    return { x: 0, y: Math.max(0, olho - queda), z, inclinar: 0, sentando };
  },
};

function sentar(modelo: Object3D, sentando: boolean): void {
  for (const nome of ['leg-l', 'leg-r']) {
    const perna = modelo.getObjectByName(nome);
    if (perna) perna.rotation.x = sentando ? DESENHO_DOS_MORADORES.pernaDaSentadaEmRadianos : 0;
  }
}

export function criarCriancasDoParque(grupo: Group, modelos: AcervoDeModelos) {
  const criancas: { indice: number; id: string; model: Object3D }[] = [];
  for (const [indice, regra] of dadosDaRegiao('park').consertos.entries()) {
    const id = regra.idDoLugar ?? '';
    if (!PARTIDA[id]) continue;
    const modelo = modelos.pegarModeloDaLuz(CRIANCAS_BRINCANDO.model).clone();
    modelo.rotation.order = 'YXZ';
    modelo.visible = false;
    grupo.add(modelo);
    criancas.push({ indice, id, model: modelo });
  }
  return (estado: EstadoDoJogo, segundos: number): void => {
    const limpo = estado.areas.filter((area) => area.done).length;
    const lotado = limpo >= estado.areas.length * CRIANCAS_BRINCANDO.deParteLimpa;
    for (const { indice, id, model: modelo } of criancas) {
      // A pessoa toma o lugar da criança; na gangorra com o Léo, também.
      modelo.visible =
        lotado &&
        estado.reabertura.consertado[indice] === true &&
        estado.brinquedos.passeio?.id !== id;
      const pose = PARTIDA[id];
      if (!modelo.visible || !pose) continue;
      const ponto = pose(segundos);
      sentar(modelo, ponto.sentando);
      const lugar = mundoDoBrinquedo(id, ponto);
      modelo.position.set(lugar.x, lugar.y, lugar.z);
      const virada = regraDoBrinquedo(id)?.rotationY ?? 0;
      modelo.rotation.set(ponto.inclinar, id === gangorra.id ? virada + Math.PI / 2 : virada, 0);
    }
  };
}
