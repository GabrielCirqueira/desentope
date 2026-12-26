// Decide se um alvo aparece, com que forma e em qual versão do modelo.
import { Frustum, type PerspectiveCamera, Sphere } from 'three';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import {
  type Acompanhamento,
  ESCONDIDO,
  ehMonteDaFolha,
  escolher,
  LONGE,
  PERTO,
  querPerto,
  restante,
} from '#desenho/lixo/alvos/lugar-do-alvo';
import type { Reservas } from '#desenho/lixo/alvos/reservas-dos-alvos';
import type { criarSensacaoDoMonte, FormaDoMonte } from '#desenho/lixo/montes/sensacao-do-monte';
import { formaDoGrande } from '#desenho/objetos-grandes/objeto-grande';
import type { Alvo } from '#regras/lixo/alvos/alvo';

/** O que a câmera enxerga. Quem desenha os alvos calcula uma vez por quadro; aqui só se lê. */
export const frustum = new Frustum();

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
export function precisaAtualizar(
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
    (alvo.boias || alvo.tipo === 'dirt' || ehMonteDaFolha(alvo)) &&
    Math.abs(agua - escrito) > DESENHO.passoDaAguaEmMetros
  );
}

/** Monte puxado ou objeto grande cedendo: precisam ser escritos a cada quadro. */
export function estaAndando(
  estado: Acompanhamento,
  alvo: Alvo,
  sensacao: ReturnType<typeof criarSensacaoDoMonte>,
): boolean {
  if (alvo.tipo === 'big' || alvo.tipo === 'dirt') {
    return (alvo.dano > 0 && alvo.pecasRestantes > 0) || estado.esmaecimento.ativo(alvo.indice);
  }
  return alvo.tipo === 'pile' && sensacao.ativo(alvo.indice);
}

export function formaDe(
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

export type Quadro = {
  camera: PerspectiveCamera;
  ajuste: AjusteDaQualidade;
  water: number;
  naFatia: boolean;
  sensacao: ReturnType<typeof criarSensacaoDoMonte>;
};

/** Decide em qual reserva o alvo fica (nenhuma, leve ou normal) e tira o que saiu da anterior. */
export function escolherModo(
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
