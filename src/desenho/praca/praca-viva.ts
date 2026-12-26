// O que se mexe na praça consertada: fonte, pipoca, postes e vitrines.

import type { Scene } from 'three';
import { VIDA_DA_PRACA as LIFE } from '#configuracao/praca/praca-viva';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarCenarioDaPraca } from '#desenho/praca/cenas-da-praca';
import { bandeirinhas } from '#desenho/praca/vida/bandeirinhas';
import { carrinhoDaPipoca } from '#desenho/praca/vida/carrinho-de-pipoca';
import { jatoDaFonte } from '#desenho/praca/vida/jato-da-fonte';
import type { Efeito } from '#desenho/praca/vida/lugar-na-praca';
import { brilhoDaLampada, janelasDaLoja } from '#desenho/praca/vida/luzes-das-lojas';
import { papelColorido } from '#desenho/praca/vida/papel-colorido';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface VidaDaPraca {
  atualizar(estado: EstadoDoJogo, segundos: number): void;
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
}

/** O que dá vida à praça depois de cada conserto e de cada loja aberta. */
export function criarVidaDaPraca(cena: Scene, modelos: AcervoDeModelos): VidaDaPraca {
  const papel = papelColorido(cena);
  const efeitos: Efeito[] = [
    jatoDaFonte(cena),
    carrinhoDaPipoca(cena),
    brilhoDaLampada(cena),
    janelasDaLoja(cena),
    bandeirinhas(cena),
    ...criarCenarioDaPraca(cena, modelos),
    papel,
  ];
  return {
    atualizar(estado, segundos) {
      for (const efeito of efeitos) efeito.atualizar(estado, segundos);
    },
    reagir(evento, estado) {
      // Papel picado só no fim de um capítulo; o do fim da região é outro, na cena final.
      if (evento.type !== 'capituloPronto') return;
      const { x, z, giro } = estado.jogador;
      const longe = LIFE.papelColorido.adianteEmMetros;
      const [emX, emZ] = [x - Math.sin(giro) * longe, z - Math.cos(giro) * longe];
      const chao = dadosDe(estado).terreno.alturaEm(emX, emZ) ?? 0;
      papel.estouro(emX, chao + 0.4, emZ);
    },
  };
}
