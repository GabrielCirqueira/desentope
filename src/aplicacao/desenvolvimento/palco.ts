// O palco de provas (`?palco`): só em desenvolvimento, em `window.__palco`. O relógio do
// jogo fica parado e só anda quando o roteiro pede, para a foto sair sempre no momento certo.

import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Ciclo } from '#aplicacao/ciclo/ciclo';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import {
  type IdDoPonto,
  olharPara,
  type ResultadoDoOlhar,
} from '#aplicacao/desenvolvimento/palco-olhar';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import {
  IDS_DA_MELHORIA,
  MELHORIAS,
  type NiveisDaMelhoria,
} from '#configuracao/comercio/melhorias';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import { carregarJogo, salvarJogo } from '#plataforma/partida-salva/guardar-e-abrir';
import type { Plataforma } from '#plataforma/plataforma';
import { pularPara } from '#regras/desenvolvimento/pular-para';
import { assentarAreas } from '#regras/lixo/areas/area-pronta';
import { progressoDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { pegarRarosVisiveis } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { recolherMoedasDaTodaRegiaoVisivel } from '#regras/regioes/moedas-antigas';
import { entrarRegiao } from '#regras/regioes/regioes';

/** A partida que o roteiro pede. O que não for dito fica como numa partida nova. */
export interface Receita {
  semente?: number;
  regiao?: IdDaRegiao;
  /** Quanto da região (e, na praça, quantas áreas) já está limpo. */
  limpo?: number;
  areas?: number;
  dinheiro?: number;
  niveis?: Partial<NiveisDaMelhoria>;
  ferramentas?: Partial<Record<IdDaFerramentaDeGari, number>>;
  mao?: IdDaFerramentaDeGari;
  consertos?: number[];
  lojas?: number[];
  minutos?: number;
  /** Mexe direto no estado antes de gravar. */
  ajuste?: (estado: EstadoDoJogo) => void;
}

export interface DependenciasDoPalco {
  desenho: DesenhoDaCena;
  jogo: Jogo;
  telas: Telas;
  ciclo: Ciclo;
  plataforma: Plataforma;
}

const PASSO_EM_MS = TEMPOS.passoEmSegundos * 1000;
/** Seis segundos: o que dura a faixa mais longa. */
const PASSOS_DO_ASSENTAMENTO = 360;

/** As regiões antes da pedida ficam limpas e abertas, como em quem chegou lá jogando. */
export function montarEstado(receita: Receita): EstadoDoJogo {
  const estado = criarEstadoInicial(receita.semente ?? 1);
  const regiao = receita.regiao ?? 'plaza';
  const niveis = Object.fromEntries(
    IDS_DA_MELHORIA.map((id) => [
      id,
      Math.min(MELHORIAS[id].nivelMaximo, receita.niveis?.[id] ?? 0),
    ]),
  );
  const pulo = { limpoEmPorcentagem: receita.limpo, areas: receita.areas, niveis };
  for (const id of IDS_DA_REGIAO) {
    if (id !== 'plaza') {
      estado.regioesAbertas.push(id);
      entrarRegiao(estado, id);
    }
    pularPara(estado, id === regiao ? pulo : { limpoEmPorcentagem: 100, niveis });
    // Quem limpou também catou os raros; sem isso a área não fica pronta.
    estado.rarosAchados.push(...pegarRarosVisiveis(estado));
    recolherMoedasDaTodaRegiaoVisivel(estado);
    assentarAreas(estado, []);
    if (id === regiao) break;
  }
  estado.dinheiro = receita.dinheiro ?? 0;
  estado.segundosJogados = (receita.minutos ?? 0) * 60;
  for (const marca of Object.keys(estado.done) as (keyof EstadoDoJogo['done'])[])
    estado.done[marca] = true;
  aplicarExtras(estado, receita);
  // Depois do final da praça, a partida segue nas outras regiões.
  if (regiao !== 'plaza') estado.finale = { etapa: 'done', segundos: 0 };
  receita.ajuste?.(estado);
  return estado;
}

/** Ferramentas, consertos e lojas da região pedida. */
function aplicarExtras(estado: EstadoDoJogo, receita: Receita): void {
  Object.assign(estado.ferramentas.niveis, receita.ferramentas ?? {});
  if (receita.mao) estado.ferramentas.segurado = receita.mao;
  for (const indice of receita.consertos ?? []) estado.reabertura.consertado[indice] = true;
  for (const indice of receita.lojas ?? []) {
    estado.reabertura.shopOpen[indice] = true;
    estado.reabertura.lojaPaga[indice] = true;
    estado.reabertura.tabuasDaLoja[indice] = 3;
  }
}

const ehMouse = (codigo: string): number | null =>
  /^Mouse\d$/.test(codigo) ? Number(codigo.slice(5)) : null;

/** Os mesmos eventos que o teclado e o mouse de verdade mandam. */
function toque(codigo: string, paraBaixo: boolean): void {
  const botao = ehMouse(codigo);
  const evento =
    botao === null
      ? new KeyboardEvent(paraBaixo ? 'keydown' : 'keyup', { code: codigo, bubbles: true })
      : new MouseEvent(paraBaixo ? 'mousedown' : 'mouseup', { button: botao, bubbles: true });
  window.dispatchEvent(evento);
}

/** O relógio da página passa a ser o do palco: os avisos da tela andam junto com o jogo. */
function tirarRelogio() {
  const realAgora = performance.now.bind(performance);
  let agoraEmMs = realAgora();
  performance.now = () => agoraEmMs;
  return {
    realMs: realAgora,
    segundos: () => agoraEmMs / 1000,
    passo: () => {
      agoraEmMs += PASSO_EM_MS;
    },
    set: (ms: number) => {
      agoraEmMs = ms;
    },
  };
}

/** O que os roteiros de foto usam, em `window.__palco`. */
export type Palco = ReturnType<typeof abrirPalco>;

export function abrirPalco(dependencias: DependenciasDoPalco) {
  const { desenho, jogo, telas, ciclo, plataforma } = dependencias;
  const relogio = tirarRelogio();
  const desenhar = desenho.desenhar;
  const pular = (): void => {};
  /** Anda `count` passos; as animações andam em todos, mas só o último se desenha. */
  const passo = (quantidade = 1): void => {
    desenho.desenhar = pular;
    // Depois de uma pausa o ciclo perde o primeiro quadro: este não gasta tempo.
    ciclo.quadro(relogio.segundos());
    for (let i = 0; i < quantidade; i++) {
      if (i === quantidade - 1) desenho.desenhar = desenhar;
      relogio.passo();
      ciclo.quadro(relogio.segundos());
    }
    desenho.desenhar = desenhar;
    if (quantidade === 0) ciclo.quadro(relogio.segundos());
  };
  const palco = {
    /** O relógio de verdade, para medir o custo de desenhar. */
    medirAgora: () => relogio.realMs(),
    /** Grava uma partida de verdade e a abre pelo mesmo caminho de quem continua a jogar. */
    async montar(receita: Receita = {}): Promise<void> {
      await salvarJogo(plataforma, tirarRetrato(montarEstado(receita)));
      const salvo = await carregarJogo(plataforma, LIMITES);
      if (salvo.situacao !== 'ok')
        throw new Error(`Palco: a partida abriu como "${salvo.situacao}"`);
      const regiao = salvo.retrato.regiao ?? 'plaza';
      if (regiao !== 'plaza') await desenho.prepararRegiao(regiao);
      jogo.carregar(restaurarEstado(salvo.retrato));
      if (telas.atual() !== 'playing') telas.go('playing');
      // Os avisos da partida de antes saem da tela; depois a partida volta ao que foi gravado.
      passo(PASSOS_DO_ASSENTAMENTO);
      jogo.carregar(restaurarEstado(salvo.retrato));
      passo(1);
    },
    passo,
    /** Põe o relógio num ponto marcado: o que pisca e balança sai igual em toda foto. */
    relogioEm: (segundos: number) => relogio.set(segundos * 1000),
    segurar: (codigo: string) => toque(codigo, true),
    soltar: (codigo: string) => toque(codigo, false),
    tecla(codigo: string, ms = PASSO_EM_MS): void {
      toque(codigo, true);
      passo(Math.max(1, Math.round(ms / PASSO_EM_MS)));
      toque(codigo, false);
      passo(1);
    },
    mouse: (x: number, y: number) =>
      window.dispatchEvent(new MouseEvent('mousemove', { movementX: x, movementY: y })),
    roda: (y: number) => window.dispatchEvent(new WheelEvent('wheel', { deltaY: y })),
    olharPara(id: IdDoPonto, metros: number, ladoEmGraus = 0): ResultadoDoOlhar {
      const resultado = olharPara(desenho, jogo.estado, id, metros, ladoEmGraus);
      passo(1);
      return resultado;
    },
    /** Redesenha o momento e deixa o nome para quem tira a foto (`scripts/provas/prova.ts`). */
    foto(nome: string): string {
      passo(0);
      return nome;
    },
    /** De 0 a 1: quanto o objeto grande já cedeu. */
    fracao(indice: number): number {
      const alvo = jogo.estado.alvos[indice];
      return alvo ? progressoDoGrande(dadosDe(jogo.estado), alvo) : 0;
    },
    get estado() {
      return jogo.estado;
    },
    jogo,
    desenho,
    telas,
  };
  Object.assign(window, { __palco: palco });
  return palco;
}
