// O que se mexe na praça consertada: fonte, pipoca, postes e vitrines.

import type { Scene } from 'three';
import { LOJAS } from '#configuracao/reabertura/lojas';
import { PORTAIS_DA_PRACA } from '#configuracao/regioes/portoes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarCenarioDaPraca } from '#desenho/praca/cenas-da-praca';
import { bandeirinhas } from '#desenho/praca/vida/bandeirinhas';
import { carrinhoDaPipoca } from '#desenho/praca/vida/carrinho-de-pipoca';
import { FONTE, jatoDaFonte } from '#desenho/praca/vida/jato-da-fonte';
import { type Efeito, lugar } from '#desenho/praca/vida/lugar-na-praca';
import { brilhoDaLampada, janelasDaLoja } from '#desenho/praca/vida/luzes-das-lojas';
import { papelColorido } from '#desenho/praca/vida/papel-colorido';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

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
      if (evento.type === 'regiaoAberta') {
        // Papel colorido no portão que acabou de abrir.
        const portal = PORTAIS_DA_PRACA.find((item) => item.to === evento.regiao);
        if (portal) papel.estouro(portal.x, 2.5, portal.z, true);
        return;
      }
      if (evento.type !== 'lojaAberta') return;
      const loja = LOJAS[evento.indice];
      if (!loja) return;
      papel.estouro(loja.x, loja.y + 2.5, loja.z + 1, false);
      if (estado.reabertura.shopOpen.every(Boolean)) {
        const fonte = lugar(FONTE);
        // Cai do alto até a altura da borda da fonte.
        papel.estouro(fonte.x, 1.2, fonte.z, true);
      }
    },
  };
}
