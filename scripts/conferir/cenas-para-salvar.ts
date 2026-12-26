// As dez cenas em que a conferência salva e abre a partida, e o que se compara nelas.

import { capacidadeDoCarrinho, estacionarCarrinhoNaPessoa } from '#regras/feira/carga-do-carrinho';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo } from '#regras/partida/passo';
import { pontoDaPorta } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm } from '../../testes/apoio/parar-diante.ts';
import { aceitarPedido } from '../../testes/robo/atender/reabertura.ts';
import { comecar, PASSO, resumir, rodar, total, USO, virado } from './partida-para-salvar.ts';

const SEGURAR_E: Acao[] = [{ type: 'segurarE' }];

interface Cena {
  nome: string;
  fazer(): EstadoDoJogo;
  /** O que prova que a partida estava mesmo no meio daquilo. */
  meio(estado: EstadoDoJogo): boolean;
  /** O que tem de aparecer igual ao abrir. */
  mostra(estado: EstadoDoJogo): string;
}

export const CENAS: Cena[] = [
  {
    nome: 'rastelo carregado',
    fazer() {
      const estado = virado('rake');
      rodar(estado, USO, () => total(estado.cargaDoRastelo.pecas) >= 5);
      return estado;
    },
    meio: (estado) => total(estado.cargaDoRastelo.pecas) >= 5,
    mostra: (estado) => `${total(estado.cargaDoRastelo.pecas)} folhas`,
  },
  {
    nome: 'pá cheia',
    fazer() {
      const estado = virado('shovel');
      rodar(estado, USO, () => estado.gesto.cargaDaPa > 0.6);
      return estado;
    },
    meio: (estado) => estado.gesto.cargaDaPa > 0.6,
    mostra: (estado) => `${resumir(estado).noChao} peças no chão`,
  },
  {
    nome: 'gancho preso',
    fazer() {
      const estado = virado('hook');
      rodar(estado, USO, () => estado.hook.etapa === 'stuck');
      return estado;
    },
    meio: (estado) => estado.hook.etapa === 'stuck',
    mostra: (estado) => `${resumir(estado).noChao} peças no chão`,
  },
  {
    nome: 'tábuas pela metade',
    fazer() {
      const estado = comecar('plaza', 100);
      const porta = pontoDaPorta(dadosDe(estado), 0);
      colocarEm(estado, porta.x, porta.z, 1);
      passo(estado, [], PASSO);
      rodar(estado, SEGURAR_E, () => (estado.reabertura.tabuasDaLoja[0] ?? 0) >= 2);
      return estado;
    },
    meio: (estado) => estado.reabertura.tabuasDaLoja[0] === 2,
    mostra: (estado) =>
      `${estado.reabertura.tabuasDaLoja[0]} tábuas soltas, paga: ${estado.reabertura.lojaPaga[0]}`,
  },
  {
    nome: 'pedido aceito',
    fazer() {
      const estado = comecar('plaza', 60);
      const pagador = { estado, gastar: () => undefined, reaberturaGasta: { valor: 0 } };
      estado.segundosJogados = 3600;
      for (let i = 0; i < 600 && estado.reabertura.pedido.etapa !== 'accepted'; i++) {
        passo(estado, [], 1);
        aceitarPedido(pagador);
      }
      return estado;
    },
    meio: (estado) => estado.reabertura.pedido.etapa === 'accepted',
    mostra: ({ reabertura: { pedido } }) =>
      `${pedido.etapa}, regra ${pedido.regra}, de ${pedido.mandante}`,
  },
  {
    nome: 'Caramelo seguindo',
    fazer() {
      const estado = comecar('plaza', 60);
      estado.reabertura.cachorroAchado = true;
      rodar(estado, [], () => false, 2);
      return estado;
    },
    meio: (estado) => estado.bichos.dog.mostrado,
    mostra: (estado) =>
      `achado: ${estado.reabertura.cachorroAchado}, a ${Math.hypot(estado.bichos.dog.x - estado.jogador.x, estado.bichos.dog.z - estado.jogador.z) < 4 ? 'menos' : 'MAIS'} de 4 m`,
  },
  {
    nome: 'aluguel guardado',
    fazer() {
      const estado = comecar('plaza', 100);
      estado.reabertura.lojaPaga[0] = estado.reabertura.shopOpen[0] = true;
      estado.reabertura.tabuasDaLoja[0] = 3;
      for (let i = 0; i < 90; i++) passo(estado, [], 1);
      return estado;
    },
    meio: (estado) => (estado.reabertura.aluguelEmSegundos[0] ?? 0) > 30,
    mostra: (estado) => `${Math.round(estado.reabertura.aluguelEmSegundos[0] ?? 0)} s de aluguel`,
  },
  {
    nome: 'carrinho cheio',
    fazer() {
      const estado = comecar('market');
      estacionarCarrinhoNaPessoa(estado);
      estado.carrinho.carga[0] = capacidadeDoCarrinho(estado);
      return estado;
    },
    meio: (estado) => total(estado.carrinho.carga) === capacidadeDoCarrinho(estado),
    mostra: (estado) => `${total(estado.carrinho.carga)} peças no carrinho`,
  },
  {
    nome: 'plantando',
    fazer() {
      const estado = comecar('park', 99);
      estado.reabertura.adubo = 50;
      const planta = dadosDe(estado).consertos.findIndex((regra) => regra.plant);
      const ponto = dadosDe(estado).consertos[planta];
      if (ponto) colocarEm(estado, ponto.x, ponto.z - 0.8, 1);
      passo(estado, [], PASSO);
      rodar(estado, SEGURAR_E, () => estado.reabertura.seguradaEmSegundos > 0.5, 5);
      return estado;
    },
    meio: (estado) =>
      estado.reabertura.tipoDaSegurada === 'repair' && estado.reabertura.seguradaEmSegundos > 0.5,
    mostra: (estado) =>
      `${estado.reabertura.adubo} de adubo, ${estado.reabertura.consertado.filter(Boolean).length} plantadas`,
  },
  {
    nome: 'na feira',
    fazer: () => comecar('market', 60),
    meio: (estado) => estado.regiao === 'market' && estado.areas.some((area) => area.done),
    mostra: (estado) =>
      `${estado.regiao}, áreas ${estado.areas.map((area) => Number(area.done)).join('')}`,
  },
];
