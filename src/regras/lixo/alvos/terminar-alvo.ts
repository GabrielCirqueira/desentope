// O que acontece quando um alvo acaba.

import { EFEITOS_DO_GRANDE } from '#configuracao/lixo/tipos-de-alvo';
import { LATINHAS_DA_MAQUINA_DE_LATINHAS } from '#configuracao/objetos-grandes/espetaculo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { limparCirculo } from '#regras/lodo/limpar-de-uma-vez';
import { derramarLatinhas } from '#regras/objetos-grandes/latinhas-da-maquina';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** Acaba o alvo e, se foi a última peça da área, a área. */
/** O que cada objeto grande faz ao sair: lava em volta ou solta o dinheiro que guardava. */
function aplicarEfeitoDoGrande(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  if (alvo.model === 'water-tank') {
    limparCirculo(estado.lodo, alvo.x, alvo.z, EFEITOS_DO_GRANDE.lavagemDaCaixaDaguaEmMetros);
  } else if (alvo.model === 'kiddie-pool') {
    limparCirculo(estado.lodo, alvo.x, alvo.z, EFEITOS_DO_GRANDE.lavagemDaPiscinaInfantilEmMetros);
  }
  if (alvo.model === LATINHAS_DA_MAQUINA_DE_LATINHAS.maquina) derramarLatinhas(estado, alvo);
  const moedas = EFEITOS_DO_GRANDE.moedasEmDinheiro[alvo.model ?? ''] ?? 0;
  if (moedas <= 0) return;
  estado.dinheiro += moedas;
  eventos.push({ type: 'bonusDoGrande', dinheiro: moedas, x: alvo.x, z: alvo.z });
}

export function terminarAlvo(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  eventos.push({ type: 'alvoLimpo', alvo: alvo.indice });
  if (alvo.tipo === 'big') aplicarEfeitoDoGrande(estado, alvo, eventos);
  const area = estado.areas[alvo.area];
  if (!area) return;
  area.alvosRestantes -= 1;
}
