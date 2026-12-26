// O peso do que se carrega: o rastelo cheio desce na mão e o saco puxa e balança.
import { PESO_NA_MAO as PESO } from '#configuracao/ferramentas/comum/peso-na-mao';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import {
  limiteDoRastelo,
  quantidadeDeRastelos,
} from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export function criarPesoNaMao(ferramenta: DesenhoDaFerramenta) {
  let carga = 0;
  let tempo = 0;
  /** Segundos desde a última peça pega com a mão. */
  let desdePegar = Number.POSITIVE_INFINITY;

  function pesarRastelo(estado: EstadoDoJogo): void {
    const desvio = ferramenta.desvioDaMao();
    if (!desvio) return;
    const { descidaEmMetros, inclinacaoEmRadianos, balancoEmMetros } = PESO.rastelo;
    const andando = Math.hypot(
      estado.jogador.x - estado.jogadorAnterior.x,
      estado.jogador.z - estado.jogadorAnterior.z,
    );
    const onda = Math.sin(tempo * PESO.ondasDoPassoPorSegundo * Math.PI * 2);
    const balanco = andando > 0 ? onda * balancoEmMetros * carga : 0;
    desvio.mover.set(balanco, -descidaEmMetros * carga, 0);
    desvio.inclinacao.set(-inclinacaoEmRadianos * carga, 0, 0);
  }

  function pesarSaco(): void {
    const desvio = ferramenta.desvioDaMao();
    if (!desvio) return;
    const { descidaEmMetros, giroEmRadianos, ondasPorSegundo, decaimentoEmSegundos } = PESO.saco;
    const forca = Math.exp(-desdePegar / decaimentoEmSegundos);
    const onda = desdePegar * ondasPorSegundo * Math.PI * 2;
    desvio.mover.set(0, -Math.sin(onda) * descidaEmMetros * forca, 0);
    desvio.inclinacao.set(0, 0, Math.sin(onda * 0.7) * giroEmRadianos * forca);
  }

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type === 'pecaLevada' && estado.ferramentas.segurado === 'hands') desdePegar = 0;
    },
    /** O quanto o rastelo está cheio agora, de 0 a 1. */
    cargaDoRastelo: (): number => carga,
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      tempo += dtEmSegundos;
      desdePegar = Math.min(10, desdePegar + dtEmSegundos);
      const cheio = quantidadeDeRastelos(estado) / limiteDoRastelo(estado);
      carga += (cheio - carga) * Math.min(1, dtEmSegundos * PESO.acompanhamentoPorSegundo);
      if (estado.ferramentas.segurado === 'rake') pesarRastelo(estado);
      else if (estado.ferramentas.segurado === 'hands') pesarSaco();
    },
  };
}
