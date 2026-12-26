// Quem anda pela cidade: chega pelo canto da rua, olha, acena, comemora e senta.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import {
  type COMPANHIA,
  DESENHO_DOS_MORADORES as VIEW,
} from '#configuracao/moradores/moradores-na-tela';
import { type Clima, mover, olharParaJogador } from '#desenho/moradores/movimentos';
import { type Corpo, corpoDescansando, type criarMultidao } from '#desenho/moradores/multidao';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import type { PoseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

type Multidao = ReturnType<typeof criarMultidao>;

/** Onde a regra quer a pessoa, e se ela chama. */
export type Desejado = PoseDoMorador & { chamando?: boolean };

interface Pessoa {
  corpo: Corpo;
  clima: Clima;
  mostrado: boolean;
  /** Ainda vem andando do canto da rua. */
  chegando: boolean;
}

const pessoa = (modelo: NomeDoModelo, assento: number): Pessoa => ({
  corpo: corpoDescansando(modelo, assento),
  clima: { andando: false, sentando: false, acenando: 0, comemorando: 0 },
  mostrado: false,
  chegando: false,
});

const terreno = (estado: EstadoDoJogo, x: number, z: number): number =>
  dadosDe(estado).terreno.alturaEm(x, z) ?? 0;

/** Um passo desde o canto até o lugar dele. */
function chegar(item: Pessoa, pose: PoseDoMorador, estado: EstadoDoJogo, segundos: number): void {
  const { corpo, clima } = item;
  const dx = pose.x - corpo.x;
  const dz = pose.z - corpo.z;
  const esquerda = Math.hypot(dx, dz);
  const velocidade = pose.correndo
    ? VIEW.chegada.corridaEmMetrosPorSegundo
    : VIEW.chegada.metrosPorSegundo;
  const passo = velocidade * segundos;
  if (esquerda <= passo) {
    item.chegando = false;
    return;
  }
  const x = corpo.x + (dx / esquerda) * passo;
  const z = corpo.z + (dz / esquerda) * passo;
  // Morador não pisa em lodo: espera antes de entrar nele. O canto de onde ele vem pode estar sujo,
  // e então ele sai de lá mesmo assim, senão nunca chegaria.
  const sujo = (emX: number, emZ: number) => temLodoEm(estado.lodo, emX, emZ);
  if (estado.regiao === 'plaza' && !sujo(corpo.x, corpo.z) && sujo(x, z)) {
    clima.andando = false;
    return;
  }
  corpo.x = x;
  corpo.z = z;
  corpo.virado = Math.atan2(dx, dz);
}

/** Leva a pessoa até onde a regra a quer; sem lugar (lodo no caminho), ela fica parada. */
function seguir(item: Pessoa, pose: Desejado, estado: EstadoDoJogo, segundos: number): void {
  const { corpo, clima } = item;
  const pulo = Math.hypot(pose.x - corpo.x, pose.z - corpo.z);
  if (pose.party) item.chegando = false;
  else if (pulo > VIEW.chegada.puloEmMetros) item.chegando = true;
  clima.andando = pose.andando || item.chegando;
  if (item.chegando) chegar(item, pose, estado, segundos);
  else {
    corpo.x = pose.x;
    corpo.z = pose.z;
    corpo.virado = pose.virado;
  }
}

/** Quem aparece no meio da partida vem do canto; quem já estava na partida aberta, não. */
function entrar(item: Pessoa, pose: PoseDoMorador, atrasado: boolean): void {
  item.mostrado = true;
  item.chegando = atrasado;
  item.corpo.x = atrasado ? Math.sign(pose.x || 1) * VIEW.chegada.xDoCanto : pose.x;
  item.corpo.z = atrasado ? Math.sign(pose.z || 1) * VIEW.chegada.zDoCanto : pose.z;
  item.corpo.virado = pose.virado;
}

/** Quem faz companhia fica parado ao lado do conserto. */
function porNoLugar(
  corpo: Corpo,
  estado: EstadoDoJogo,
  ponto: { x: number; z: number },
  quem: (typeof COMPANHIA)[number],
): void {
  corpo.x = ponto.x + quem.dx;
  corpo.z = ponto.z + quem.dz;
  corpo.y = terreno(estado, corpo.x, corpo.z);
  corpo.virado = quem.virado;
}

/** Partida aberta agora: ninguém está no meio de um aceno nem de uma festa. */
function sossegarPessoas(pessoas: readonly Pessoa[]): void {
  for (const item of pessoas) {
    item.mostrado = false;
    item.clima.acenando = item.clima.comemorando = 0;
  }
}

export function criarPessoas(modelos: readonly NomeDoModelo[]) {
  const pessoas = modelos.map(pessoa);
  const convidados = new Map<number, Pessoa>();
  let relogio = 0;
  let ondaEm = 0;
  // Cada partida aberta traz uma lista de alvos nova; o objeto do estado é sempre o mesmo.
  let carregado: EstadoDoJogo['alvos'] | null = null;

  function cumprimentar(item: Pessoa, estado: EstadoDoJogo): void {
    const { corpo, clima } = item;
    if (ondaEm > 0 || clima.andando || clima.comemorando > 0) return;
    if (Math.hypot(estado.jogador.x - corpo.x, estado.jogador.z - corpo.z) > VIEW.onda.metros)
      return;
    clima.acenando = VIEW.onda.segundos;
    ondaEm = VIEW.onda.intervaloEmSegundos;
  }

  /** Um quadro de quem já apareceu: anda, gasta o aceno e a festa, e acena de novo. */
  function passo(
    item: Pessoa,
    pose: Desejado | null,
    estado: EstadoDoJogo,
    segundos: number,
  ): void {
    const { corpo, clima } = item;
    if (pose) seguir(item, pose, estado, segundos);
    else clima.andando = false;
    clima.sentando = pose?.sentando === true && !clima.andando;
    clima.acenando -= segundos;
    clima.comemorando -= segundos;
    corpo.y =
      terreno(estado, corpo.x, corpo.z) + (clima.sentando ? (pose?.elevacaoDoAssento ?? 0) : 0);
    if (pose?.chamando) clima.acenando = 1;
    else cumprimentar(item, estado);
  }

  return {
    andar(
      multidao: Multidao,
      estado: EstadoDoJogo,
      poseDe: (indice: number) => Desejado | null,
      segundos: number,
    ): void {
      relogio += segundos;
      ondaEm -= segundos;
      const atrasado = carregado === estado.alvos;
      if (!atrasado) {
        ondaEm = 0;
        sossegarPessoas(pessoas);
      }
      carregado = estado.alvos;
      for (const [indice, item] of pessoas.entries()) {
        const pose = poseDe(indice);
        if (pose && !item.mostrado) entrar(item, pose, atrasado);
        if (!item.mostrado) continue;
        passo(item, pose, estado, segundos);
        const ritmo = pose?.correndo ? VIEW.golpeDaCorridaMaisRapido : 1;
        mover(item.corpo, item.clima, relogio * ritmo + indice);
        olharParaJogador(item.corpo, estado.jogador);
        multidao.acrescentar(item.corpo);
      }
    },
    companhia(
      multidao: Multidao,
      estado: EstadoDoJogo,
      lista: typeof COMPANHIA,
      segundos: number,
    ): void {
      for (const [indice, quem] of lista.entries()) {
        const ponto = dadosDe(estado).consertos[quem.repair];
        if (!ponto || estado.reabertura.consertado[quem.repair] !== true) continue;
        const item = convidados.get(indice) ?? pessoa(quem.model, indice + pessoas.length);
        convidados.set(indice, item);
        const { corpo } = item;
        porNoLugar(corpo, estado, ponto, quem);
        item.clima.sentando = quem.sentada;
        item.clima.comemorando -= segundos;
        mover(corpo, item.clima, relogio + indice);
        olharParaJogador(corpo, estado.jogador);
        multidao.acrescentar(corpo);
      }
    },
    /** O corpo de quem está na tela, para o que ele leva junto. */
    corpoDe: (indice: number): Corpo | null =>
      pessoas[indice]?.mostrado ? pessoas[indice].corpo : null,
    comemorar(): void {
      for (const item of [...pessoas, ...convidados.values()])
        item.clima.comemorando = VIEW.comemorar.segundos;
    },
  };
}

export type Moradores = ReturnType<typeof criarPessoas>;
