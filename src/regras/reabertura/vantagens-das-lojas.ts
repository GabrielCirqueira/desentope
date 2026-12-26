// O que cada loja aberta melhora.
import { type IdDaVantagem, VANTAGENS } from '#configuracao/reabertura/lojas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** A loja que dá a vantagem está aberta? */
export function temVantagem(estado: EstadoDoJogo, vantagem: IdDaVantagem): boolean {
  return dadosDe(estado).lojas.some(
    (loja, indice) => loja.vantagem === vantagem && estado.reabertura.shopOpen[indice] === true,
  );
}

/** Os multiplicadores das lojas abertas, para a conta dos números da pessoa. Sem loja aberta, tudo 1. */
export interface FatoresDaVantagem {
  ritmo: number;
  capacidade: number;
  strength: number;
  bonusDaCargaCheia: number;
}

export const SEM_VANTAGENS: FatoresDaVantagem = {
  ritmo: 1,
  capacidade: 1,
  strength: 1,
  bonusDaCargaCheia: 0,
};

export function fatoresDaVantagem(estado: EstadoDoJogo): FatoresDaVantagem {
  return {
    ritmo: temVantagem(estado, 'pace') ? VANTAGENS.fatorDoRitmo : 1,
    capacidade: temVantagem(estado, 'backpack') ? VANTAGENS.fatorDaMochila : 1,
    strength: temVantagem(estado, 'strength') ? VANTAGENS.fatorDaForca : 1,
    bonusDaCargaCheia: temVantagem(estado, 'fullLoad') ? VANTAGENS.bonusDaCargaCheia : 0,
  };
}
