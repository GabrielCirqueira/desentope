// O lixo da praça na tela: qual modelo mostrar e onde.
import { Frustum, Matrix4, type PerspectiveCamera, type Scene, Sphere } from 'three';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  type Acompanhamento,
  acompanhar,
  colocar,
  ESCONDIDO,
  ehMonteDaFolha,
  escolher,
  LONGE,
  PERTO,
  querPerto,
  restante,
} from '#desenho/lixo/alvos/lugar-do-alvo';
import { criarReservas, type Reservas } from '#desenho/lixo/alvos/reservas-dos-alvos';
import { criarSensacaoDoMonte, type FormaDoMonte } from '#desenho/lixo/montes/sensacao-do-monte';
import { formaDoGrande } from '#desenho/objetos-grandes/objeto-grande';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export interface DesenhoDosAlvos {
  /** `aguaEmMetros`: a altura da água sobre o piso, para as boias e o corte do fundo. */
  atualizar(
    alvos: readonly Alvo[],
    camera: PerspectiveCamera,
    aguaEmMetros: number,
    indiceMirado: number,
    quadroEmSegundos: number,
  ): void;
  /** Uma puxada num monte: ele balança e murcha. */
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
  dispose(): void;
}

const frustum = new Frustum();
const matrizDoDesenho = new Matrix4();
const esfera = new Sphere();
const formaAgora: FormaDoMonte = {
  fracao: 1,
  inclinar: 0,
  xDaDirecao: 0,
  zDaDirecao: 1,
  xDoTremor: 0,
  zDoTremor: 0,
};

/** Não aparece só se já foi limpo ou está fora da vista. Distância e água não escondem nada. */
function estaEscondido(alvo: Alvo, sumindo: boolean): boolean {
  if (alvo.pecasRestantes === 0 && !sumindo) return true;
  const cy = alvo.y + DESENHO.centroDaEsferaEmMetros;
  esfera.center.set(alvo.x, cy, alvo.z);
  esfera.radius = RAIO_DO_ALVO_EM_METROS[alvo.tipo] + DESENHO.margemDoCampoEmMetros;
  return !frustum.intersectsSphere(esfera);
}

function distanciaPara(alvo: Alvo, camera: PerspectiveCamera): number {
  return Math.hypot(
    alvo.x - camera.position.x,
    alvo.y - camera.position.y,
    alvo.z - camera.position.z,
  );
}

/** A posição precisa ser escrita de novo: perdeu peças, a boia subiu ou ainda não foi escrita. */
function precisaAtualizar(
  estado: Acompanhamento,
  indice: number,
  alvo: Alvo,
  agua: number,
  andando: boolean,
): boolean {
  if (andando) return true;
  const escrito = estado.ultimaAgua[indice] ?? Number.NaN;
  if (Number.isNaN(escrito) || alvo.pecasRestantes !== estado.ultimasPecas[indice]) return true;
  if (alvo.lavagem !== estado.ultimaLavagem[indice]) return true;
  if (alvo.x !== estado.ultimoX[indice] || alvo.z !== estado.ultimoZ[indice]) return true;
  return (
    (alvo.boias || ehMonteDaFolha(alvo)) && Math.abs(agua - escrito) > DESENHO.passoDaAguaEmMetros
  );
}

/** Monte puxado ou objeto grande cedendo: precisam ser escritos a cada quadro. */
function estaAndando(
  estado: Acompanhamento,
  alvo: Alvo,
  sensacao: ReturnType<typeof criarSensacaoDoMonte>,
): boolean {
  if (alvo.tipo === 'big' || alvo.tipo === 'dirt') {
    return (alvo.dano > 0 && alvo.pecasRestantes > 0) || estado.esmaecimento.ativo(alvo.indice);
  }
  return alvo.tipo === 'pile' && sensacao.ativo(alvo.indice);
}

function formaDe(
  estado: Acompanhamento,
  alvo: Alvo,
  sensacao: ReturnType<typeof criarSensacaoDoMonte>,
  camera: PerspectiveCamera,
): FormaDoMonte | null {
  if (alvo.tipo === 'big') {
    const andando = formaDoGrande(
      estado.dados,
      alvo,
      camera.position.x,
      camera.position.z,
      estado.tempo,
      formaAgora,
    );
    return andando ? formaAgora : null;
  }
  return sensacao.forma(alvo.indice, restante(estado, alvo.indice, alvo), formaAgora)
    ? formaAgora
    : null;
}

type Quadro = {
  camera: PerspectiveCamera;
  ajuste: AjusteDaQualidade;
  water: number;
  naFatia: boolean;
  sensacao: ReturnType<typeof criarSensacaoDoMonte>;
};

/** Decide em qual reserva o alvo fica (nenhuma, leve ou normal) e tira o que saiu da anterior. */
function escolherModo(
  estado: Acompanhamento,
  indice: number,
  alvo: Alvo,
  par: Reservas,
  quadro: Quadro,
) {
  const { camera, ajuste, naFatia } = quadro;
  // Só uma fatia por quadro decide entre o modelo normal e o leve.
  if (naFatia) {
    const perto = querPerto(ajuste, estado.quererPerto[indice] === 1, distanciaPara(alvo, camera));
    estado.quererPerto[indice] = perto ? 1 : 0;
  }
  const escondido = estaEscondido(alvo, estado.esmaecimento.ativo(indice));
  const proximo = escondido
    ? ESCONDIDO
    : estado.quererPerto[indice] === 1 && par.perto
      ? PERTO
      : LONGE;
  const era = estado.modo[indice] ?? ESCONDIDO;
  if (proximo !== era) {
    escolher(par, era)?.tirar(indice);
    estado.modo[indice] = proximo;
  }
  return { proximo, era };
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

export function criarDesenhoDosAlvos(
  cena: Scene,
  modelos: AcervoDeModelos,
  ajuste: AjusteDaQualidade,
  donos: number,
  dados: DadosDaRegiao,
): DesenhoDosAlvos {
  const reservas = criarReservas(cena, modelos, ajuste, donos);
  let estado: Acompanhamento | null = null;
  let parAceso: Reservas | null = null;
  const sensacao = criarSensacaoDoMonte();

  /** Partida nova ou carregada: tudo volta a ser decidido do zero. */
  function ligar(alvos: readonly Alvo[]): Acompanhamento {
    for (const par of reservas.values()) {
      par.longe.limpar();
      par.perto?.limpar();
    }
    sensacao.limpar();
    estado?.esmaecimento.limpar();
    return acompanhar(dados, alvos);
  }

  /** Só o alvo mirado é clareado; o anterior volta ao normal. */
  function destaque(alvos: readonly Alvo[], indice: number): void {
    const alvo = alvos[indice];
    const par = alvo ? (reservas.get(`${alvo.tipo}:${alvo.model ?? ''}`) ?? null) : null;
    if (parAceso && parAceso !== par) {
      parAceso.longe.definirAceso(-1, 1);
      parAceso.perto?.definirAceso(-1, 1);
    }
    parAceso = par;
    par?.longe.definirAceso(indice, MIRA.brilhoDoDestaque);
    par?.perto?.definirAceso(indice, MIRA.brilhoDoDestaque);
  }

  return {
    atualizar(alvos, camera, agua, indiceMirado, quadroEmSegundos) {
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
      destaque(alvos, perto ? indiceMirado : -1);
    },
    reagir(evento, jogo) {
      if (!estado) return;
      if (evento.type === 'alvoLimpo' && jogo.alvos[evento.alvo]?.tipo === 'dirt') {
        estado.esmaecimento.comecar(evento.alvo);
        return;
      }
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
