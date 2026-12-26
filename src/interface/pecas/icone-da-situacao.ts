// O desenho de cada situação de missão: a forma muda junto com a cor, para não depender dela.
import type { SituacaoDaMissao } from '#regras/missoes/estado-das-missoes';

const TRACOS: Record<SituacaoDaMissao, string> = {
  feita: '<path d="M5 12.5 10 17.5 19 7"/>',
  pronta: '<circle cx="12" cy="12" r="6.5"/>',
  sujo: '<path d="M12 4c4 5 6 7.500 6 10.500a6 6 0 0 1-12 0C6 11.500 8 9 12 4Z"/>',
  semDinheiro:
    '<path d="M16 7.500c-1-1.500-2.500-2-4-2-2.500 0-4 1.300-4 3 0 4 8 2.500 8 6.500 0 1.900-1.600 3.200-4 3.200-1.800 0-3.300-.7-4.300-2.200M12 3v18"/>',
  presa: '<path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6Z"/>',
};

export const iconeDaSituacao = (situacao: SituacaoDaMissao): string =>
  `<svg viewBox="0 0 24 24" aria-hidden="true">${TRACOS[situacao]}</svg>`;
