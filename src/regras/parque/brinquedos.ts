// Usar os brinquedos e receber o aluguel das barracas.

import { BRINQUEDOS, IDS_DO_BRINQUEDO, SENTAR } from '#configuracao/parque/brinquedos';
import { MOVIMENTO_DO_BRINQUEDO } from '#configuracao/parque/movimento-dos-brinquedos';
import { comecarCenaDaRegiao } from '#regras/final/cena-da-regiao';
import { brinquedoProximoDaqui } from '#regras/parque/brinquedo-perto';
import {
  giroDoBrinquedo,
  mundoDoBrinquedo,
  regraDoBrinquedo,
} from '#regras/parque/movimento-dos-brinquedos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { areasProntas } from '#regras/regioes/portoes';

export interface EstadoDosBrinquedos {
  /** O brinquedo em que a pessoa está agora. */
  passeio?: BrinquedoBrincando | undefined;
  /** Quais já foram usados nesta sessão (a conquista dos 4 conta daqui). */
  usado: string[];
  estavaSegurado: boolean;
  /** Regiões cuja faixa de "limpa" já saiu nesta sessão. */
  anunciado: string[];
  /** Segundos de aluguel guardados em cada barraca montada, pelo índice do conserto. */
  aluguelDaBarracaEmSegundos: Record<number, number>;
}

export interface BrinquedoBrincando {
  id: string;
  segundos: number;
  /** Onde a pessoa estava ao subir: andar sai do brinquedo. */
  deX: number;
  deZ: number;
  /** Na gangorra: o Léo vem para a outra ponta. */
  parceiro: boolean;
}

/** Começa o passeio: vira a pessoa para o lado do brinquedo. */
function prender(estado: EstadoDoJogo, id: string): void {
  const { jogador } = estado;
  if (id !== BRINQUEDOS.gazebo.id) {
    jogador.giro = giroDoBrinquedo(id);
    estado.jogadorAnterior.giro = jogador.giro;
    jogador.inclinacao = 0;
  }
  const regra = regraDoBrinquedo(id);
  const parceiro =
    id === MOVIMENTO_DO_BRINQUEDO.seesaw.id &&
    regra !== null &&
    Math.hypot(regra.x - BRINQUEDOS.gazebo.x, regra.z - BRINQUEDOS.gazebo.z) <=
      MOVIMENTO_DO_BRINQUEDO.seesaw.parceiroEmMetros;
  estado.brinquedos.passeio = { id, segundos: 0, deX: jogador.x, deZ: jogador.z, parceiro };
}

/** Sai quem andou; do coreto, quem se afastou; o escorregador acaba sozinho, lá embaixo. */
function passeioEm(estado: EstadoDoJogo, dtEmSegundos: number): void {
  const { passeio } = estado.brinquedos;
  if (!passeio) return;
  passeio.segundos += dtEmSegundos;
  const { jogador } = estado;
  const { gazebo: coreto } = BRINQUEDOS;
  const saiu =
    passeio.id === coreto.id
      ? Math.hypot(jogador.x - coreto.x, jogador.z - coreto.z) > coreto.alcanceEmMetros
      : Math.hypot(jogador.x - passeio.deX, jogador.z - passeio.deZ) > SENTAR.posicaoEmMetros;
  const { subidaEmSegundos, paraBaixoEmSegundos } = MOVIMENTO_DO_BRINQUEDO.slide;
  if (saiu) estado.brinquedos.passeio = undefined;
  else if (
    passeio.id === MOVIMENTO_DO_BRINQUEDO.slide.id &&
    passeio.segundos >= subidaEmSegundos + paraBaixoEmSegundos
  ) {
    deslizarParaFora(estado);
  }
}

/** Sai pela ponta da rampa, ainda com embalo. */
function deslizarParaFora(estado: EstadoDoJogo): void {
  const { id, metrosParaSair, sairMetrosPorSegundo } = MOVIMENTO_DO_BRINQUEDO.slide;
  const sair = mundoDoBrinquedo(id, { x: 0, y: 0, z: metrosParaSair });
  const adiante = mundoDoBrinquedo(id, { x: 0, y: 0, z: metrosParaSair + 1 });
  Object.assign(estado.jogador, { x: sair.x, z: sair.z });
  Object.assign(estado.jogadorAnterior, { x: sair.x, z: sair.z });
  estado.movimento.vx = (adiante.x - sair.x) * sairMetrosPorSegundo;
  estado.movimento.vz = (adiante.z - sair.z) * sairMetrosPorSegundo;
  estado.brinquedos.passeio = undefined;
}

export const criarBrinquedos = (): EstadoDosBrinquedos => ({
  usado: [],
  estavaSegurado: false,
  anunciado: [],
  aluguelDaBarracaEmSegundos: {},
});

/** Aperta E perto de um brinquedo: usa, uma vez por aperto. */
export function atualizarBrinquedos(
  estado: EstadoDoJogo,
  segurarE: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  passeioEm(estado, dtEmSegundos);
  const toque = segurarE && !estado.brinquedos.estavaSegurado;
  estado.brinquedos.estavaSegurado = segurarE;
  if (!toque || estado.brinquedos.passeio) return;
  const id = brinquedoProximoDaqui(estado);
  if (!id) return;
  const brinquedo = (IDS_DO_BRINQUEDO as readonly string[]).includes(id);
  if (brinquedo && !estado.brinquedos.usado.includes(id)) estado.brinquedos.usado.push(id);
  if (brinquedo) prender(estado, id);
  eventos.push({ type: 'brinquedoUsado', id });
}

/** A faixa de região limpa: sai uma vez, na feira e no parque, quando a última área termina. */
export function anunciarRegiaoLimpa(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const { regiao } = estado;
  if (regiao === 'plaza' || estado.brinquedos.anunciado.includes(regiao)) return;
  if (areasProntas(estado, regiao) < dadosDe(estado).areas.length) return;
  estado.brinquedos.anunciado.push(regiao);
  eventos.push({ type: 'regiaoLimpa', regiao });
  comecarCenaDaRegiao(estado);
}
