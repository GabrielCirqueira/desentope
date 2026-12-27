// Segurar e andar: a cabeça da ferramenta vai à frente da pessoa e apaga o lodo por onde passa.

import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { finalOcupado } from '#regras/final/final-ocupado';
import { PUXADO } from '#regras/lixo/alvos/alvo-na-mira';
import { atualizarOnda } from '#regras/lodo/encher-o-rolo';
import { lembrarLugar } from '#regras/lodo/escorrer-fiapo';
import {
  atualizarEspalhamento,
  colocarCabeca,
  esfregarLargura,
  pegarFerramentaDoChao,
} from '#regras/lodo/escovao/cabeca-do-escovao';
import { lavarLinha, pagarFiapos } from '#regras/lodo/escovao/pagar-lodo';
import { rodarParte, virarLamina } from '#regras/lodo/escovao/passo-do-escovao';
import { recolherComFerramenta } from '#regras/lodo/escovao/recolher-com-o-escovao';
import { atualizarSequencia, folgaDaSequencia } from '#regras/lodo/escovao/sem-parar';
import { avisarBlocos, type BlocoFechado } from '#regras/lodo/fechar-bloco';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** Reaproveitada a cada passo. */
const fechados: BlocoFechado[] = [];

export function atualizarFerramentaDoChao(
  estado: EstadoDoJogo,
  segurado: boolean,
  dtEmSegundos: number,
  aguaEmMetros: number,
  eventos: EventoDoJogo[],
): void {
  const cabeca = estado.ferramentaDoChao;
  const mirado =
    estado.miraEmSegundos >= MIRA.permanenciaEmSegundos
      ? estado.alvos[estado.alvoDaMira]
      : undefined;
  cabeca.equipado =
    estado.ferramentas.segurado === 'scrubber' &&
    !finalOcupado(estado) &&
    !(mirado && PUXADO.includes(mirado.tipo));
  cabeca.tirado = 0;
  const limpando = segurado && cabeca.equipado;
  if (limpando) cabeca.esfregadaEmSegundos += dtEmSegundos;
  const ferramenta = pegarFerramentaDoChao(estado);
  const deX = cabeca.x;
  const deZ = cabeca.z;
  colocarCabeca(estado, ferramenta, aguaEmMetros);
  virarLamina(estado, dtEmSegundos);
  atualizarEspalhamento(estado, limpando, dtEmSegundos);
  const larguraEmMetros = esfregarLargura(estado);
  // O primeiro passo do traço não liga o ponto de antes: a pessoa pode ter andado longe.
  fechados.length = 0;
  if (limpando) {
    cabeca.tirado = lavarLinha(
      estado,
      {
        deX: cabeca.limpando ? deX : cabeca.x,
        deZ: cabeca.limpando ? deZ : cabeca.z,
        paraX: cabeca.x,
        paraZ: cabeca.z,
        larguraEmMetros,
        giro: estado.jogador.giro + cabeca.viradaEmRadianos,
        // A lâmina limpa tudo: a força já virou passo mais lento.
        strength: 1,
        dtEmSegundos,
      },
      fechados,
    );
    lembrarLugar(cabeca.rastro, cabeca.x, cabeca.z, larguraEmMetros / 2);
    recolherComFerramenta(estado, larguraEmMetros, dtEmSegundos * rodarParte(estado), eventos);
  }
  pagarFiapos(estado, dtEmSegundos);
  avisarBlocos(estado, fechados, dtEmSegundos, eventos);
  atualizarSequencia(cabeca, dtEmSegundos, folgaDaSequencia(estado));
  cabeca.limpando = limpando;
  atualizarOnda(estado, larguraEmMetros, dtEmSegundos);
}
