// A volta de uma música: onde ela recomeça, a emenda sem estalo e o ponto em que entra.
import { type Faixa, MUSICA } from '#configuracao/som/musicas';
import { decodificar } from '#som/motor/decodificar';

/** Onde a faixa volta ao começo: o último compasso inteiro, sem a sobra que o arquivo traz no fim. */
export const fimDaVolta = (memoria: AudioBuffer, compasso: number): number =>
  Math.max(1, Math.round(memoria.duration / compasso)) * compasso;

/** Apaga o estalo da emenda: as duas pontas da volta chegam ao silêncio em milésimos. */
function amaciarEmenda(memoria: AudioBuffer, compasso: number): void {
  const pontos = Math.round(MUSICA.emendaEmSegundos * memoria.sampleRate);
  const fim = Math.min(
    memoria.length,
    Math.round(fimDaVolta(memoria, compasso) * memoria.sampleRate),
  );
  for (let canal = 0; canal < memoria.numberOfChannels; canal++) {
    const onda = memoria.getChannelData(canal);
    for (let i = 0; i < pontos; i++) {
      const peso = i / pontos;
      onda[i] = (onda[i] ?? 0) * peso;
      onda[fim - 1 - i] = (onda[fim - 1 - i] ?? 0) * peso;
    }
  }
}

/** A faixa pronta para tocar, já sem estalo na emenda. */
export async function carregarFaixa(contexto: AudioContext, faixa: Faixa): Promise<AudioBuffer> {
  const memoria = await decodificar(contexto, faixa.arquivo);
  if (faixa.ciclo) amaciarEmenda(memoria, faixa.compassoEmSegundos);
  return memoria;
}

/** Em que ponto a próxima entra: o mesmo da melodia em que a outra saiu, no começo de um compasso. */
export function pontoDeEntrada(
  memoria: AudioBuffer,
  faixa: Faixa,
  passadosEmSegundos: number,
): number {
  if (!faixa.ciclo) return 0;
  const compassos = Math.floor(passadosEmSegundos / faixa.compassoEmSegundos + 0.001);
  return (compassos * faixa.compassoEmSegundos) % fimDaVolta(memoria, faixa.compassoEmSegundos);
}
