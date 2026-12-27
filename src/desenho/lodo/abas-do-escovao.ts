// As abas do Escovão: o corpo do meio não estica, e só o que está fora dele cresce até a largura da
// faixa. Num vão estreito a aba que encosta dobra para trás. Só desenho: a faixa limpa não muda.
import { type Object3D, Vector4 } from 'three';
import { JOGADOR } from '#configuracao/jogador/corpo';
import { ABAS } from '#configuracao/lodo/sensacao-de-limpar';
import { dentroDeParedeQueMuda } from '#regras/jogador/paredes-que-mudam';
import { esfregarLargura, pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Um Escovão só na tela: os mesmos valores servem a todas as cabeças. */
export const UNIFORMES_DAS_ABAS = {
  /** O meio da cabeça (x, z) e o seno e o cosseno do giro dela. */
  uCabeca: { value: new Vector4(0, 0, 0, 1) },
  /** Meia largura do corpo, quanto a aba estica, e o espaço livre à esquerda e à direita. */
  uAbas: { value: new Vector4(1, 1, 99, 99) },
};

export const DECLARAR_ABAS = /* glsl */ `
uniform vec4 uCabeca, uAbas;
vec2 abrirAbas(vec2 p) {
  vec2 aoLado = vec2(uCabeca.w, -uCabeca.z), paraTras = uCabeca.zw, d = p - uCabeca.xy;
  float x = dot(d, aoLado), z = dot(d, paraTras), longe = abs(x), livre = x < 0. ? uAbas.z : uAbas.w;
  if (longe > uAbas.x) longe = uAbas.x + (longe - uAbas.x) * uAbas.y;
  float sobra = max(0., longe - livre);
  return uCabeca.xy + aoLado * sign(x) * (longe - sobra * ${ABAS.parteQueRecolhe.toFixed(3)}) + paraTras * (z + sobra * ${ABAS.parteQueVaiParaTras.toFixed(3)});
}`;

/** A largura que o desenho tem de ter: a da faixa limpa, com a espuma dos lados no nível 15. */
export const larguraNaTela = (estado: EstadoDoJogo, larguraDaCabeca: number): number =>
  larguraDaCabeca + esfregarLargura(estado) - pegarFerramentaDoChao(estado).larguraEmMetros;

/** Quanto a aba estica para a ponta do modelo cair na ponta da faixa. */
export function esticarAba(meiaDoModelo: number, meiaDaFaixa: number): number {
  const corpo = meiaDoModelo * ABAS.parteDoCorpo;
  return Math.max(ABAS.menorEsticada, (meiaDaFaixa - corpo) / (meiaDoModelo - corpo));
}

/** Do meio até a parede ou a barraca daquele lado, no máximo `meia`. */
function medirLivre(estado: EstadoDoJogo, cabeca: Object3D, lado: number, meia: number): number {
  const { obstaculos } = dadosDe(estado);
  const aoLadoX = Math.cos(cabeca.rotation.y) * lado;
  const aoLadoZ = -Math.sin(cabeca.rotation.y) * lado;
  const bate = (longe: number): boolean => {
    const x = cabeca.position.x + aoLadoX * longe;
    const z = cabeca.position.z + aoLadoZ * longe;
    return obstaculos.batidas(x, z) || dentroDeParedeQueMuda(estado, x, z);
  };
  // Em cima de coisa baixa, como a grade do bueiro, não há vão: a aba fica aberta.
  if (bate(0)) return meia;
  // A parede já conta com a folga da pessoa: a aba chega mais perto dela que os pés.
  for (let longe = ABAS.passoEmMetros; longe < meia; longe += ABAS.passoEmMetros)
    if (bate(longe)) return Math.min(meia, longe + JOGADOR.raioEmMetros);
  return meia;
}

export function criarAbas() {
  const { uCabeca, uAbas } = UNIFORMES_DAS_ABAS;
  /** O quanto cada lado está aberto agora, em metros. */
  const aberta = { esquerda: 0, direita: 0 };
  return {
    aberta,
    /** `escala` é a da troca de ferramenta; `meiaDoModelo` já vem sem ela. */
    abrir(
      estado: EstadoDoJogo,
      cabeca: Object3D,
      meiaDoModelo: number,
      larguraEmMetros: number,
      escala: number,
      dtEmSegundos: number,
    ): void {
      const meia = larguraEmMetros / 2;
      const { x, z } = cabeca.position;
      const giro = cabeca.rotation.y;
      const parte = Math.min(1, ABAS.dobraPorSegundo * dtEmSegundos);
      const { esquerda, direita } = aberta;
      aberta.esquerda = esquerda + (medirLivre(estado, cabeca, -1, meia) - esquerda) * parte;
      aberta.direita = direita + (medirLivre(estado, cabeca, 1, meia) - direita) * parte;
      const corpo = meiaDoModelo * ABAS.parteDoCorpo * escala;
      uCabeca.value.set(x, z, Math.sin(giro), Math.cos(giro));
      uAbas.value.set(
        corpo,
        esticarAba(meiaDoModelo, meia),
        // Aberta até o fim não há o que dobrar: a folga evita que a ponta trema.
        aberta.esquerda > meia - ABAS.folgaEmMetros ? 99 : Math.max(corpo, aberta.esquerda),
        aberta.direita > meia - ABAS.folgaEmMetros ? 99 : Math.max(corpo, aberta.direita),
      );
    },
  };
}
