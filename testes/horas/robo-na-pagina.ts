// Roda dentro da página do jogo: o robô joga o jogo desenhado.

import type { Jogo } from '#aplicacao/ciclo/jogo';
import { LODO } from '#configuracao/lodo/lodo';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import { pegarQuantidadeDeMochilas } from '#regras/lixo/mochila/mochila';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { pegarItensDoRaroVisivel } from '#regras/raros/raros';
import {
  colocarEm,
  ficarNaCacamba,
  ficarNoAlvo,
  ficarNoTampao,
  proximoAlvo,
} from '../apoio/parar-diante';
import { comprarBem, VIAGEM_EM_SEGUNDOS } from '../robo/estrategias';

const PASSO_EM_MS = 50;
/** Quanto tempo a praça livre fica na tela antes de começar outra partida. */
const PRACA_EM_MS = 20_000;
const BOTOES = ['Andar pela praça'];

interface Progresso {
  partidas: number;
  area: number;
  segundosJogados: number;
}

function venderEComprar(jogo: Jogo): void {
  // A viagem passa de uma vez, como no robô dos testes.
  jogo.passo(VIAGEM_EM_SEGUNDOS);
  ficarNaCacamba(jogo.estado);
  jogo.enviar({ type: 'vender' });
  jogo.passo(TEMPOS.passoEmSegundos);
  for (let melhoria = comprarBem(jogo.estado); melhoria; melhoria = comprarBem(jogo.estado)) {
    jogo.fazer({ type: 'comprarMelhoria', melhoria });
  }
}

/** Os ralos ainda trancados: a pessoa não consegue usá-los, e o robô não insiste neles. */
function ralosPresos(estado: EstadoDoJogo): Set<number> {
  const preso = new Set<number>();
  for (const alvo of estado.alvos) {
    if (alvo.tipo === 'drain' && raloRestanteParaLimpo(estado, alvo.area) > 0)
      preso.add(alvo.indice);
  }
  return preso;
}

/** Um raro à vista vem primeiro: a área só termina com ele coletado. */
function proximoRaro(estado: EstadoDoJogo): Alvo | undefined {
  return pegarItensDoRaroVisivel(estado)[0]?.alvo;
}

/** A casa suja que se está esfregando: fica até limpar, para não procurar a cada passo. */
let celulaSuja = -1;

/** Sem alvo para usar, falta lodo: vai até uma casa suja de uma área aberta e esfrega. */
function limparPonto(jogo: Jogo): boolean {
  const { estado } = jogo;
  if ((estado.lodo.casas[celulaSuja] ?? 0) === 0) {
    const zonas = estado.lodo.zonas;
    const abrir = (zona: number) => estado.areas[zona]?.done === false;
    celulaSuja = estado.lodo.casas.findIndex((valor, k) => valor > 0 && abrir(zonas[k] ?? -1));
  }
  if (celulaSuja < 0) return false;
  const x = xDaCelula(celulaSuja % LODO.tamanhoDaGrade);
  const z = zDaCelula(Math.floor(celulaSuja / LODO.tamanhoDaGrade));
  colocarEm(estado, x, z, 1);
  jogo.enviar({ type: 'usar' });
  jogo.passo(TEMPOS.passoEmSegundos);
  return true;
}

function tocarPasso(jogo: Jogo): void {
  const { estado } = jogo;
  const cheio = pegarQuantidadeDeMochilas(estado) >= pegarNumeros(estado.niveis).capacidade;
  // No fim, o tampão sai segurando o botão, sem mirar nada.
  const alvo =
    estado.finale.etapa === 'none'
      ? (proximoRaro(estado) ?? proximoAlvo(estado, ralosPresos(estado)))
      : null;
  if (estado.finale.etapa === 'none' && !cheio && !alvo && limparPonto(jogo)) return;
  if (estado.finale.etapa === 'none' && (cheio || !alvo)) {
    venderEComprar(jogo);
    return;
  }
  // Solto e mancha saem com a ferramenta de chão passando em cima.
  if (alvo?.tipo === 'loose' || alvo?.tipo === 'dirt') colocarEm(estado, alvo.x, alvo.z, 1);
  else if (alvo) ficarNoAlvo(estado, alvo);
  else ficarNoTampao(estado);
  jogo.enviar({ type: 'usar' });
  jogo.passo(TEMPOS.passoEmSegundos);
}

function botoesDoClique(): void {
  for (const botao of document.querySelectorAll('button')) {
    if (BOTOES.includes(botao.textContent ?? '') && botao.checkVisibility()) botao.click();
  }
}

let pausado = false;

/** Cena fixa para comparar o começo com o fim: praça nova, mesma semente, robô parado. */
export function mostrarCenaDaSondagem(jogo: Jogo): void {
  pausado = true;
  jogo.carregar(criarEstadoInicial(1));
}

export function retomar(): void {
  pausado = false;
}

/** `speed` é quantos segundos de jogo passam por segundo de relógio. */
export function comecarEncharcar(jogo: Jogo, velocidade: number): () => Progresso {
  const progresso = { partidas: 1, area: 0, segundosJogados: 0 };
  let terminadoEmMs = 0;
  const passosPorPasso = Math.round((velocidade * PASSO_EM_MS) / 1000 / TEMPOS.passoEmSegundos);
  setInterval(() => {
    if (pausado) return;
    // A praça é o primeiro final: a partida longa recomeça quando o bueiro abre.
    if (jogo.estado.finale.etapa === 'done') {
      terminadoEmMs += PASSO_EM_MS;
      botoesDoClique();
      if (terminadoEmMs < PRACA_EM_MS) return;
      terminadoEmMs = 0;
      jogo.carregar(criarEstadoInicial(progresso.partidas++));
    }
    for (let i = 0; i < passosPorPasso && jogo.estado.finale.etapa !== 'done'; i++)
      tocarPasso(jogo);
  }, PASSO_EM_MS);
  return () => {
    progresso.area = jogo.estado.indiceDaArea + 1;
    progresso.segundosJogados = Math.round(jogo.estado.segundosJogados);
    return progresso;
  };
}
