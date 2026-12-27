// O aluguel das barracas da feira, recebido ao passar perto.

import { ALUGUEL_DA_BARRACA } from '#configuracao/parque/brinquedos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O aluguel das barracas montadas: junta com o tempo e cai na mão de quem passa perto. */
export function atualizarAluguelDaBarraca(
  estado: EstadoDoJogo,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  if (estado.regiao === 'plaza') return;
  const limite = ALUGUEL_DA_BARRACA.maximoEmMinutos * 60;
  const { aluguelDaBarracaEmSegundos } = estado.brinquedos;
  for (const [indice, regra] of dadosDe(estado).consertos.entries()) {
    if (!regra.montar || regra.plant || regra.idDoLugar?.startsWith('stall') !== true) continue;
    if (!estado.reabertura.consertado[indice]) continue;
    const salvo = Math.min(limite, (aluguelDaBarracaEmSegundos[indice] ?? 0) + dtEmSegundos);
    aluguelDaBarracaEmSegundos[indice] = salvo;
    if (salvo < ALUGUEL_DA_BARRACA.minimoEmMinutos * 60) continue;
    if (
      Math.hypot(estado.jogador.x - regra.x, estado.jogador.z - regra.z) >
      ALUGUEL_DA_BARRACA.passadaEmMetros
    )
      continue;
    const dinheiro = Math.floor(
      (salvo / 60) * regra.precoEmDinheiro * ALUGUEL_DA_BARRACA.aluguelPorParteDoMinuto,
    );
    if (dinheiro <= 0) continue;
    estado.dinheiro += dinheiro;
    aluguelDaBarracaEmSegundos[indice] = 0;
    eventos.push({ type: 'aluguelDaBarraca', dinheiro });
  }
}
