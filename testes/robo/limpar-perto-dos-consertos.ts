// O robô limpa o que sobrou em volta de barracas e plantas.

import { CONSERTO } from '#configuracao/reabertura/consertos';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import { areaDoConserto } from '#regras/missoes/capitulos';
import { etapaDoConserto } from '#regras/reabertura/consertos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm } from '../apoio/parar-diante';
import { andar, equiparEscovao, segurar } from './andar-e-vender';
import type { Sessao } from './corrida';
import { esfregaoParaCima, puxar } from './puxar-alvos';

/** Passo do robô: a ferramenta apaga em linha, então não precisa de 60 por segundo. */
const PASSO_EM_SEGUNDOS = 0.1;

/** Esfrega o lodo que sobrou num círculo em volta de um conserto. */
function esfregarLodoEmVolta(sessao: Sessao, cx: number, cz: number): void {
  const { estado } = sessao;
  const intervalo = CONSERTO.raioLimpoEmMetros / 2;
  for (let dx = -CONSERTO.raioLimpoEmMetros; dx <= CONSERTO.raioLimpoEmMetros; dx += intervalo) {
    for (let dz = -CONSERTO.raioLimpoEmMetros; dz <= CONSERTO.raioLimpoEmMetros; dz += intervalo) {
      const x = cx + dx;
      const z = cz + dz;
      if (!temLodoEm(estado.lodo, x, z)) continue;
      andar(sessao, x, z);
      equiparEscovao(sessao);
      estado.ferramentaDoChao.limpando = false;
      for (let t = 0; t < 3 && temLodoEm(estado.lodo, x, z); t += PASSO_EM_SEGUNDOS) {
        colocarEm(estado, x, z, 1);
        segurar(sessao, 'clean');
      }
    }
  }
}

/**
 * Barracas e plantas só se consertam com tudo limpo em volta. A área "pronta" deixa até 1% de
 * sujeira, então o robô limpa o que sobrou perto de cada conserto antes de pagar por ele.
 */
export function limparEmVoltaConsertos(sessao: Sessao, soDaArea?: number): void {
  const { estado } = sessao;
  for (const [indice, regras] of dadosDe(estado).consertos.entries()) {
    if (soDaArea !== undefined && areaDoConserto(dadosDe(estado), indice) !== soDaArea) continue;
    for (
      let tentativas = 0;
      tentativas < 40 && etapaDoConserto(estado, indice) === 'dirty';
      tentativas++
    ) {
      const resta = estado.alvos.find(
        (t) =>
          t.pecasRestantes > 0 &&
          t.tipo !== 'loose' &&
          Math.hypot(t.x - regras.x, t.z - regras.z) <= CONSERTO.raioLimpoEmMetros + 0.6,
      );
      if (resta && resta.tipo !== 'drain') {
        puxar(sessao, resta);
        esfregaoParaCima(sessao, resta.area);
        continue;
      }
      esfregarLodoEmVolta(sessao, regras.x, regras.z);
    }
  }
}
