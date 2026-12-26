// Posição, giro e tamanho de cada alvo na tela.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { CAMADA } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import { LAVAGEM, MONTE } from '#configuracao/lixo/tipos-de-alvo';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { ReservaDaInstancia } from '#desenho/cena/instancias/reserva-de-instancias';
import type { Reservas } from '#desenho/lixo/alvos/reservas-dos-alvos';
import type { FormaDoMonte } from '#desenho/lixo/montes/sensacao-do-monte';
import {
  criarEsmaecimentoDaSujeira,
  type EsmaecimentoDaSujeira,
  escalaDaSujeira,
} from '#desenho/lodo/mancha';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { ehDesabou } from '#regras/lixo/alvos/alvo';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export const ESCONDIDO = 0;
export const LONGE = 1;
export const PERTO = 2;

const matriz = new Matrix4();
const posicao = new Vector3();
const escala = new Vector3();
const giro = new Quaternion();
const inclinar = new Quaternion();
const inclinarEixo = new Vector3();
const tremor = new Vector3();
const PARA_CIMA = new Vector3(0, 1, 0);
const DIREITA = new Vector3(1, 0, 0);
/** A sujeira em pé: o decalque deitado, erguido. */
const levantar = new Quaternion().setFromAxisAngle(DIREITA, Math.PI / 2);

/** O que se sabe de cada alvo desde o último quadro. */
export interface Acompanhamento {
  dados: DadosDaRegiao;
  alvos: readonly Alvo[];
  /** Peças que o alvo tinha ao começar, para o monte murchar. */
  total: Int32Array;
  modo: Uint8Array;
  quererPerto: Uint8Array;
  ultimasPecas: Int32Array;
  ultimaAgua: Float32Array;
  /** Quanto do monte já aparecia lavado. */
  ultimaLavagem: Float32Array;
  /** Onde o solto foi escrito, para ele ser reescrito quando a varredura o move. */
  ultimoX: Float32Array;
  ultimoZ: Float32Array;
  /** Para onde cada monte foi puxado, para tombar para esse lado. */
  emDirecaoX: Float32Array;
  emDirecaoZ: Float32Array;
  /** Segundos desde o começo, para o tremor dos objetos grandes. */
  tempo: number;
  /** Manchas que acabaram de sair e estão sumindo. */
  esmaecimento: EsmaecimentoDaSujeira;
  cursor: number;
}

export function acompanhar(dados: DadosDaRegiao, alvos: readonly Alvo[]): Acompanhamento {
  return {
    dados,
    alvos,
    total: Int32Array.from(alvos, (t) => t.pecas),
    modo: new Uint8Array(alvos.length),
    quererPerto: new Uint8Array(alvos.length),
    ultimasPecas: new Int32Array(alvos.length).fill(-1),
    ultimaAgua: new Float32Array(alvos.length).fill(Number.NaN),
    ultimaLavagem: new Float32Array(alvos.length),
    emDirecaoX: new Float32Array(alvos.length),
    emDirecaoZ: new Float32Array(alvos.length),
    tempo: 0,
    esmaecimento: criarEsmaecimentoDaSujeira(),
    ultimoX: Float32Array.from(alvos, (t) => t.x),
    ultimoZ: Float32Array.from(alvos, (t) => t.z),
    cursor: 0,
  };
}

export const escolher = (par: Reservas, modo: number): ReservaDaInstancia | null =>
  modo === PERTO ? par.perto : modo === LONGE ? par.longe : null;

/** Dentro da distância o modelo normal; a folga evita piscar na borda. */
export function querPerto(ajuste: AjusteDaQualidade, era: boolean, distancia: number): boolean {
  const normal = ajuste.desenhoDoNormalEmMetros;
  if (normal <= 0) return false;
  return distancia < (era ? normal + DESENHO.folgaDeTrocaEmMetros : normal);
}

/** O que falta do alvo, de 0 a 1, em relação ao que ele tinha ao começar. */
export function restante(faixa: Acompanhamento, indice: number, alvo: Alvo): number {
  const inicial = faixa.total[indice] ?? 1;
  return inicial > 0 ? alvo.pecasRestantes / inicial : 0;
}

export const ehMonteDaFolha = (alvo: Alvo): boolean =>
  alvo.tipo === 'pile' && (alvo.model?.startsWith('leaves') ?? false);

/** O solto boia na linha da água; o monte de folhas também, um pouco afundado. */
function alturaEm(alvo: Alvo, agua: number): number {
  // A mancha sobe com a água, como o lodo: no fundo turvo ninguém a veria.
  if (alvo.tipo === 'dirt') return Math.max(alvo.y, agua + LAVAGEM.acimaDaAguaEmMetros);
  if (alvo.boias) return Math.max(alvo.y, agua);
  return ehMonteDaFolha(alvo)
    ? Math.max(alvo.y, agua - SENSACAO.pile.afundarDaFolhaEmMetros)
    : alvo.y;
}

/** A cada leva perdida o monte tomba mais um pouco para quem puxa, e fica assim. */
function inclinacaoPorQuarto(faixa: Acompanhamento, indice: number, fracao: number): void {
  const x = faixa.emDirecaoX[indice] ?? 0;
  const z = faixa.emDirecaoZ[indice] ?? 0;
  const caido = Math.floor((1 - fracao) * MONTE.quedas + 0.001);
  if (caido <= 0 || (x === 0 && z === 0)) return;
  inclinar.setFromAxisAngle(
    inclinarEixo.set(z, 0, -x),
    -caido * SENSACAO.pile.inclinacaoDoQuartoEmRadianos,
  );
  giro.premultiply(inclinar);
}

/** Até onde a lama ainda cobre o monte: desce do topo ao chão enquanto se lava. */
const camadaEmMetros = (alvo: Alvo, topoEmMetros: number): number =>
  alvo.lavagem === 0
    ? CAMADA.cheioEmMetros
    : Math.max(0, topoEmMetros * (1 - alvo.lavagem) - (alvo.lavagem >= 1 ? 1 : 0));

export function colocar(
  faixa: Acompanhamento,
  indice: number,
  reserva: ReservaDaInstancia,
  agua: number,
  forma: FormaDoMonte | null,
): void {
  const alvo = faixa.alvos[indice];
  if (!alvo) return;
  // Um monte em movimento usa o tamanho suavizado; parado, o que falta de verdade.
  const f = forma ? forma.fracao : restante(faixa, indice, alvo);
  const monte = alvo.tipo === 'pile';
  // A sujeira encolhe das bordas para o centro; a que acabou de sair some em 0,3 s.
  const lavagem =
    alvo.tipo === 'dirt'
      ? (faixa.esmaecimento.escalar(indice) ?? escalaDaSujeira(alvo, faixa.dados))
      : 1;
  const largura = monte
    ? DESENHO.escalaDaLarguraMinimaDoMonte + (1 - DESENHO.escalaDaLarguraMinimaDoMonte) * f
    : lavagem;
  // Desabado: o que sobrou fica espalhado, baixo.
  const plano = ehDesabou(alvo) ? SENSACAO.pile.alturaDesabada : 1;
  const crescido =
    DESENHO.escalaDaAlturaMinimaDoMonte + (1 - DESENHO.escalaDaAlturaMinimaDoMonte) * f;
  const altura = monte ? crescido * plano : lavagem;
  posicao.set(alvo.x, alturaEm(alvo, agua), alvo.z);
  if (forma) posicao.add(tremor.set(forma.xDoTremor, 0, forma.zDoTremor));
  giro.setFromAxisAngle(PARA_CIMA, alvo.rotationY);
  // O balanço inclina o monte para o lado da puxada, em volta de um eixo na horizontal.
  if (forma && forma.inclinar !== 0) {
    inclinar.setFromAxisAngle(
      inclinarEixo.set(forma.zDaDirecao, 0, -forma.xDaDirecao),
      forma.inclinar,
    );
    giro.premultiply(inclinar);
  }
  if (monte) inclinacaoPorQuarto(faixa, indice, f);
  // A sujeira em pé é o decalque deitado, erguido de frente para onde ela aponta.
  if (alvo.emPe) giro.multiply(levantar);
  escala.set(largura, altura, largura);
  reserva.por(indice, matriz.compose(posicao, giro, escala));
  if (monte) reserva.definirCamada(indice, camadaEmMetros(alvo, reserva.alturaEmMetros * altura));
  faixa.ultimaLavagem[indice] = alvo.lavagem;
}
