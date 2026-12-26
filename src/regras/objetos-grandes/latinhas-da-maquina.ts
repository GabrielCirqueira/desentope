// As latinhas da máquina de bebida (F28): soltos guardados no fim da lista, já contados como
// catados, que voltam ao chão quando a máquina sai.

import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { LATINHAS_DA_MAQUINA_DE_LATINHAS } from '#configuracao/objetos-grandes/espetaculo';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import { mudarDeLugar } from '#regras/lixo/alvos/grade-de-alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Na criação da região: cinco soltos dormindo dentro de cada máquina. */
export function acrescentarLatinhasAdormecidas(alvos: Alvo[]): void {
  for (const maquina of alvos.filter(
    (alvo) => alvo.model === LATINHAS_DA_MAQUINA_DE_LATINHAS.maquina,
  )) {
    for (let i = 0; i < LATINHAS_DA_MAQUINA_DE_LATINHAS.quantidade; i++) {
      alvos.push({
        ...maquina,
        indice: alvos.length,
        tipo: 'loose',
        model: LATINHAS_DA_MAQUINA_DE_LATINHAS.model,
        boias: true,
        pecasRestantes: 0,
        pecas: 1,
        dano: 0,
      });
    }
  }
}

export function derramarLatinhas(estado: EstadoDoJogo, maquina: Alvo): void {
  const area = estado.areas[maquina.area];
  if (!area) return;
  const terreno = dadosDaRegiao(estado.regiao).terreno;
  const dormindo = estado.alvos.filter(
    (t) => t.tipo === 'loose' && t.pecasRestantes === 0 && t.x === maquina.x && t.z === maquina.z,
  );
  for (const [i, latinha] of dormindo.entries()) {
    const angulo = (i / dormindo.length) * Math.PI * 2;
    const x = maquina.x + Math.cos(angulo) * LATINHAS_DA_MAQUINA_DE_LATINHAS.anelEmMetros;
    const z = maquina.z + Math.sin(angulo) * LATINHAS_DA_MAQUINA_DE_LATINHAS.anelEmMetros;
    const y = terreno.alturaEm(x, z);
    const [deX, deZ] = [latinha.x, latinha.z];
    // Fora do chão (parede, borda), a latinha cai onde a máquina estava.
    latinha.x = y === null ? maquina.x : x;
    latinha.z = y === null ? maquina.z : z;
    latinha.y = y ?? maquina.y;
    latinha.pecasRestantes = 1;
    mudarDeLugar(estado.alvos, latinha, deX, deZ);
    area.alvosRestantes += 1;
    area.pecasRestantes += REGRAS_DO_ALVO.loose.peso;
  }
}
