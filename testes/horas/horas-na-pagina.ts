// Roda dentro da página: horas de jogo aceleradas, com o jogo desenhando e trocando de região.

import type { Jogo } from '#aplicacao/ciclo/jogo';
import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { ferramentaNecessaria } from '#regras/ferramentas/comum/posse-e-troca';
import { finalOcupado } from '#regras/final/final-ocupado';
import { pegarQuantidadeDeMochilas } from '#regras/lixo/mochila/mochila';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import {
  colocarEm,
  ficarNaCacamba,
  ficarNoAlvo,
  ficarNoTampao,
  proximoAlvo,
} from '../apoio/parar-diante';

const PASSO_EM_SEGUNDOS = 1 / 60;
const PASSOS_POR_QUADRO = 20;
/** Um alvo que não cede neste tanto de passos fica de lado. */
const PASSOS_ATE_DESISTIR = 900;
const GRADE = 128;

export interface Horas {
  /** Anda `seconds` de jogo e para, para quem mede de fora. */
  tocar(segundos: number): Promise<{ segundosJogados: number; regiao: string; restante: number }>;
  /** Uma partida nova com as três ruas abertas. */
  fresco(): void;
  /** Mais um conserto e mais uma loja nesta região: a rua vai enchendo de gente. */
  reabrir(): void;
}

function comecar(): EstadoDoJogo {
  const estado = criarEstadoInicial(7);
  for (const id of IDS_DAS_FERRAMENTAS_DE_GARI) estado.ferramentas.niveis[id] = 5;
  estado.niveis = { size: 4, strength: 6, speed: 4, backpack: 5 };
  estado.dinheiro = 20_000;
  estado.regioesAbertas = ['market', 'park'];
  return estado;
}

/** Conserta o próximo conserto e abre a próxima loja da região. */
function reabrirMaisUm(estado: EstadoDoJogo): void {
  const { consertado, shopOpen: lojaAberta, lojaPaga, tabuasDaLoja } = estado.reabertura;
  const { consertos, lojas } = dadosDe(estado);
  const conserto = consertos.findIndex((_, indice) => !consertado[indice]);
  if (conserto >= 0) consertado[conserto] = true;
  const loja = lojas.findIndex((_, indice) => !lojaAberta[indice]);
  if (loja < 0) return;
  lojaAberta[loja] = lojaPaga[loja] = true;
  tabuasDaLoja[loja] = 3;
}

/** Decide o que fazer a cada passo: o final, vender, o alvo da vez ou o lodo. */
function criarMao(jogo: Jogo) {
  let pular = new Set<number>();
  let ultimo = -1;
  let tentativas = 0;
  let celula = 0;

  /** Sem alvo, esfrega a próxima casa suja. */
  const esfregar = (estado: EstadoDoJogo): void => {
    const { casas } = estado.lodo;
    for (let i = 0; i < casas.length && (casas[celula] ?? 0) === 0; i++)
      celula = (celula + 1) % casas.length;
    estado.ferramentas.segurado = 'scrubber';
    const tamanho = Math.round(Math.sqrt(casas.length)) || GRADE;
    colocarEm(estado, xDaCelula(celula % tamanho), zDaCelula(Math.floor(celula / tamanho)), 1);
  };

  const agir = (estado: EstadoDoJogo): void => {
    if (finalOcupado(estado)) {
      ficarNoTampao(estado);
      jogo.enviar({ type: 'usar' });
      return;
    }
    if (pegarQuantidadeDeMochilas(estado) >= pegarNumeros(estado.niveis).capacidade) {
      ficarNaCacamba(estado);
      jogo.enviar({ type: 'segurarE' });
      return;
    }
    const alvo = proximoAlvo(estado, pular);
    tentativas = alvo?.indice === ultimo ? tentativas + 1 : 0;
    ultimo = alvo?.indice ?? -1;
    if (alvo && tentativas > PASSOS_ATE_DESISTIR) pular.add(alvo.indice);
    if (alvo) {
      estado.ferramentas.segurado = ferramentaNecessaria(alvo, estado.ferramentas);
      ficarNoAlvo(estado, alvo);
    } else esfregar(estado);
    // Solta de vez em quando: o gancho e a pá só valem ao soltar.
    if (tentativas % 90 < 75) jogo.enviar({ type: 'usar' });
  };

  return {
    agir,
    esquecerPulados(): void {
      pular = new Set();
    },
  };
}

export function criarHoras(jogo: Jogo): Horas {
  const { agir, esquecerPulados } = criarMao(jogo);
  return {
    tocar: (segundos) =>
      new Promise((pronto) => {
        let restante = Math.round(segundos / PASSO_EM_SEGUNDOS);
        esquecerPulados();
        const quadro = (): void => {
          for (let i = 0; i < PASSOS_POR_QUADRO && restante > 0; i++, restante--) {
            agir(jogo.estado);
            jogo.passo(PASSO_EM_SEGUNDOS);
          }
          if (restante > 0) requestAnimationFrame(quadro);
          else {
            const { estado } = jogo;
            pronto({
              segundosJogados: estado.segundosJogados,
              regiao: estado.regiao,
              restante: estado.alvos.filter((alvo) => alvo.pecasRestantes > 0).length,
            });
          }
        };
        requestAnimationFrame(quadro);
      }),
    fresco: () => jogo.carregar(comecar()),
    reabrir: () => reabrirMaisUm(jogo.estado),
  };
}
