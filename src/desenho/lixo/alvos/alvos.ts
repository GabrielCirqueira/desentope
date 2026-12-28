// O lixo da praça na tela: qual modelo mostrar e onde.

import { Matrix4, type PerspectiveCamera, type Scene } from 'three';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  escolherModo,
  estaAndando,
  formaDe,
  frustum,
  precisaAtualizar,
  type Quadro,
} from '#desenho/lixo/alvos/escolher-forma';
import {
  type Acompanhamento,
  acompanhar,
  colocar,
  escolher,
  restante,
} from '#desenho/lixo/alvos/lugar-do-alvo';
import { criarReservas, type Reservas } from '#desenho/lixo/alvos/reservas-dos-alvos';
import { criarSensacaoDoMonte } from '#desenho/lixo/montes/sensacao-do-monte';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const matrizDoDesenho = new Matrix4();

export interface DesenhoDosAlvos {
  /** `aguaEmMetros`: a altura da água sobre o piso, para as boias e o corte do fundo. */
  atualizar(
    alvos: readonly Alvo[],
    camera: PerspectiveCamera,
    aguaEmMetros: number,
    indiceMirado: number,
    quadroEmSegundos: number,
    /** O mirado fica cinza: não cabe mais nada. */
    mochilaCheia: boolean,
  ): void;
  /** Uma puxada num monte: ele balança e murcha. */
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
  dispose(): void;
}

function atualizarAlvo(
  estado: Acompanhamento,
  indice: number,
  par: Reservas,
  quadro: Quadro,
): void {
  const alvo = estado.alvos[indice];
  if (!alvo) return;
  const { water: agua, sensacao } = quadro;
  const { proximo, era } = escolherModo(estado, indice, alvo, par, quadro);
  const reserva = escolher(par, proximo);
  if (!reserva) return;
  const andando = estaAndando(estado, alvo, sensacao);
  if (proximo === era && !precisaAtualizar(estado, indice, alvo, agua, andando)) return;
  estado.ultimasPecas[indice] = alvo.pecasRestantes;
  estado.ultimaAgua[indice] = agua;
  estado.ultimoX[indice] = alvo.x;
  estado.ultimoZ[indice] = alvo.z;
  const forma = andando ? formaDe(estado, alvo, sensacao, quadro.camera) : null;
  colocar(estado, indice, reserva, agua, forma);
}

/** O realce do alvo mirado. */
function criarDestaque(reservas: ReturnType<typeof criarReservas>) {
  let parAceso: Reservas | null = null;

  /** Só o alvo mirado é clareado; o anterior volta ao normal. */
  function destaque(alvos: readonly Alvo[], indice: number, mochilaCheia: boolean): void {
    const brilho = mochilaCheia ? MIRA.brilhoComMochilaCheia : MIRA.brilhoDoDestaque;
    const alvo = alvos[indice];
    const par = alvo ? (reservas.get(`${alvo.tipo}:${alvo.model ?? ''}`) ?? null) : null;
    if (parAceso && parAceso !== par) {
      parAceso.longe.definirAceso(-1, 1);
      parAceso.perto?.definirAceso(-1, 1);
    }
    parAceso = par;
    par?.longe.definirAceso(indice, brilho);
    par?.perto?.definirAceso(indice, brilho);
  }
  return destaque;
}

/** Tira todos os alvos da cena. */
function esvaziar(reservas: ReturnType<typeof criarReservas>) {
  for (const par of reservas.values()) {
    par.longe.limpar();
    par.perto?.limpar();
  }
}

type SensacaoDoMonte = ReturnType<typeof criarSensacaoDoMonte>;

/** O monte puxado balança, treme antes de cair e a sujeira lavada some. */
function mexerMonte(
  estado: Acompanhamento,
  sensacao: SensacaoDoMonte,
  evento: EventoDoJogo,
  jogo: EstadoDoJogo,
): void {
  if (evento.type === 'alvoLimpo' && jogo.alvos[evento.alvo]?.tipo === 'dirt') {
    estado.esmaecimento.comecar(evento.alvo);
    return;
  }
  if (evento.type === 'monteCaiu') sensacao.avisar(evento.alvo);
  if (evento.type !== 'alvoAtingido') return;
  const alvo = jogo.alvos[evento.alvo];
  if (alvo?.tipo !== 'pile') return;
  const dx = alvo.x - jogo.jogador.x;
  const dz = alvo.z - jogo.jogador.z;
  const comprimento = Math.hypot(dx, dz) || 1;
  const f = restante(estado, alvo.indice, alvo);
  estado.emDirecaoX[alvo.indice] = dx / comprimento;
  estado.emDirecaoZ[alvo.indice] = dz / comprimento;
  sensacao.bater(alvo.indice, dx / comprimento, dz / comprimento, f, alvo.pecasRestantes);
}

export function criarDesenhoDosAlvos(
  cena: Scene,
  modelos: AcervoDeModelos,
  ajuste: AjusteDaQualidade,
  donos: number,
  dados: DadosDaRegiao,
): DesenhoDosAlvos {
  const reservas = criarReservas(cena, modelos, ajuste, donos);
  let estado: Acompanhamento | null = null;
  const sensacao = criarSensacaoDoMonte();

  /** Partida nova ou carregada: tudo volta a ser decidido do zero. */
  function ligar(alvos: readonly Alvo[]): Acompanhamento {
    esvaziar(reservas);
    sensacao.limpar();
    estado?.esmaecimento.limpar();
    return acompanhar(dados, alvos);
  }

  const destaque = criarDestaque(reservas);

  return {
    atualizar(alvos, camera, agua, indiceMirado, quadroEmSegundos, mochilaCheia) {
      if (estado?.alvos !== alvos) estado = ligar(alvos);
      matrizDoDesenho.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(matrizDoDesenho);
      const fim = estado.cursor + DESENHO.alvosDaFatia;
      for (const [indice, alvo] of alvos.entries()) {
        const par = reservas.get(`${alvo.tipo}:${alvo.model ?? ''}`);
        if (!par) continue;
        const naFatia = indice >= estado.cursor && indice < fim;
        atualizarAlvo(estado, indice, par, { camera, ajuste, water: agua, naFatia, sensacao });
      }
      estado.tempo += quadroEmSegundos;
      estado.esmaecimento.atualizar(quadroEmSegundos);
      sensacao.atualizar(quadroEmSegundos);
      estado.cursor = fim >= alvos.length ? 0 : fim;
      const mirado = alvos[indiceMirado];
      const perto =
        mirado &&
        Math.hypot(mirado.x - camera.position.x, mirado.z - camera.position.z) <
          MIRA.contornoEmMetros;
      destaque(alvos, perto ? indiceMirado : -1, mochilaCheia);
    },
    reagir(evento, jogo) {
      if (estado) mexerMonte(estado, sensacao, evento, jogo);
    },
    dispose() {
      for (const par of reservas.values()) {
        par.longe.dispose();
        par.perto?.dispose();
      }
      reservas.clear();
    },
  };
}
