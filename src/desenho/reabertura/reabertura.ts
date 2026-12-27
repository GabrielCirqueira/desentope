// Consertos e lojas na tela.
import type { Scene } from 'three';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarMoradores } from '#desenho/moradores/moradores';
import { criarVidaDaPraca } from '#desenho/praca/praca-viva';
import {
  assentarConserto,
  montarConsertos,
  mostrarConserto,
} from '#desenho/reabertura/consertos-na-cena';
import { itensDaFachadaDaLoja } from '#desenho/reabertura/itens-da-reabertura';
import { criarLojasAbertas } from '#desenho/reabertura/loja-aberta';
import { atualizarLoja, montarLojas, portasDoLote } from '#desenho/reabertura/lojas-que-reabrem';
import { acrescentarMapa } from '#desenho/regioes/mapa';
import { criarPortais, itensEscondidosDoPortal } from '#desenho/regioes/portoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** O mapa da praça, sem as 8 fachadas que viram loja, mais as peças soltas dos consertos e portas. */
export function acrescentarPraca(cena: Scene, modelos: AcervoDeModelos): DesenhoDaReabertura {
  acrescentarMapa(
    cena,
    modelos,
    BASE_DA_PRACA,
    new Set([...itensDaFachadaDaLoja(), ...itensEscondidosDoPortal()]),
  );
  const reabertura = criarReabertura(cena, modelos);
  const moradores = criarMoradores(cena, modelos);
  const vida = criarVidaDaPraca(cena, modelos);
  const portais = criarPortais(cena, modelos);
  return {
    atualizar(estado, dt) {
      reabertura.atualizar(estado, dt);
      moradores.atualizar(estado, dt);
      vida.atualizar(estado, dt);
      portais.atualizar(estado, dt);
    },
    reagir(evento, estado) {
      vida.reagir(evento, estado);
      moradores.reagir(evento, estado);
    },
  };
}

export interface DesenhoDaReabertura {
  atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void;
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
}

/** Os 8 consertos e as 8 portas de loja: peças soltas, fora dos blocos juntados do mapa. */
export function criarReabertura(cena: Scene, modelos: AcervoDeModelos): DesenhoDaReabertura {
  const consertos = montarConsertos(cena, modelos);
  const lojasAbertas = criarLojasAbertas(modelos);
  const lojas = montarLojas(cena, modelos, lojasAbertas);
  const lotes = portasDoLote(cena, lojas);
  let primeiro = true;
  return {
    atualizar(estado, dt) {
      const { tipoDaSegurada, indiceDaSegurada, seguradaEmSegundos } = estado.reabertura;
      const segurando = tipoDaSegurada === 'repair' ? indiceDaSegurada : -1;
      for (const [indice, desenho] of consertos.entries()) {
        const pronto = estado.reabertura.consertado[indice] === true;
        // Na primeira vez o que já estava feito aparece pronto, sem a animação.
        if (primeiro) assentarConserto(desenho, pronto);
        mostrarConserto(desenho, pronto, segurando === indice ? seguradaEmSegundos : 0, dt);
      }
      lojasAbertas.passo(dt);
      for (const [indice, desenho] of lojas.entries()) {
        atualizarLoja(desenho, estado, indice, primeiro, dt);
        const aluguel = estado.reabertura.aluguelEmSegundos[indice] ?? 0;
        lojasAbertas.atualizar(desenho.vida, estado.reabertura.shopOpen[indice] === true, aluguel);
      }
      primeiro = false;
      for (const lote of lotes) lote.atualizar();
    },
    reagir() {},
  };
}
