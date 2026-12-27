// Quem anda pela cidade: chega pelo canto da rua, olha, acena, comemora e senta.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import {
  type COMPANHIA,
  DESENHO_DOS_MORADORES as VIEW,
} from '#configuracao/moradores/moradores-na-tela';
import { olhar } from '#desenho/moradores/descanso';
import { mover } from '#desenho/moradores/movimentos';
import type { Corpo } from '#desenho/moradores/multidao';
import {
  type Desejado,
  entrar,
  type Multidao,
  type Pessoa,
  pessoa,
  porNoLugar,
  seguir,
  sossegarPessoas,
  terreno,
} from '#desenho/moradores/uma-pessoa';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** A pessoa que joga está perto o bastante para ver o aceno. */
const estaPerto = ({ corpo }: Pessoa, { jogador }: EstadoDoJogo): boolean =>
  Math.hypot(jogador.x - corpo.x, jogador.z - corpo.z) <= VIEW.onda.metros;

/** Um quadro de quem já apareceu: anda, gasta o aceno e a festa, e acena de novo. */
function passo(item: Pessoa, pose: Desejado | null, estado: EstadoDoJogo, segundos: number): void {
  const { corpo, clima, chegando: vinhaChegando } = item;
  if (pose) seguir(item, pose, estado, segundos);
  else clima.andando = false;
  clima.sentando = pose?.sentando === true && !clima.andando;
  clima.acenando -= segundos;
  clima.comemorando -= segundos;
  corpo.y =
    terreno(estado, corpo.x, corpo.z) + (clima.sentando ? (pose?.elevacaoDoAssento ?? 0) : 0);
  // Acena ao chegar; depois disso, só quando algo perto é consertado.
  if (vinhaChegando && !item.chegando && estaPerto(item, estado))
    clima.acenando = VIEW.onda.segundos;
}

/** Anda e mexe pernas e braços; quem corre balança mais depressa. */
function passoComRitmo(
  item: Pessoa,
  pose: Desejado | null,
  estado: EstadoDoJogo,
  segundos: number,
  relogio: number,
  indice: number,
) {
  passo(item, pose, estado, segundos);
  const ritmo = pose?.correndo ? VIEW.golpeDaCorridaMaisRapido : 1;
  mover(item.corpo, item.clima, relogio * ritmo + indice);
}

/** Quem acabou de vir usar o conserto cumprimenta quem consertou, uma vez só. */
function cumprimentarAoChegar(item: Pessoa, estado: EstadoDoJogo): void {
  if (!item.mostrado && estaPerto(item, estado)) item.clima.acenando = VIEW.onda.segundos;
  item.mostrado = true;
}

/** Cada modelo passa pelas cores em ordem: os iguais que vivem no mesmo lugar saem diferentes. */
function criarGuardaRoupa() {
  const jaVestidos = new Map<NomeDoModelo, number>();
  return (modelo: NomeDoModelo, assento: number): Pessoa => {
    const tom = jaVestidos.get(modelo) ?? 0;
    jaVestidos.set(modelo, tom + 1);
    return pessoa(modelo, assento, tom);
  };
}

/** Falso no primeiro quadro de cada partida aberta: ela traz uma lista de alvos nova. */
function criarContinua() {
  let carregado: EstadoDoJogo['alvos'] | null = null;
  return ({ alvos }: EstadoDoJogo): boolean => {
    const mesma = carregado === alvos;
    carregado = alvos;
    return mesma;
  };
}

export function criarPessoas(modelos: readonly NomeDoModelo[]) {
  const vestir = criarGuardaRoupa();
  const pessoas = modelos.map(vestir);
  const convidados = new Map<number, Pessoa>();
  let relogio = 0;
  const continua = criarContinua();

  return {
    andar(
      multidao: Multidao,
      estado: EstadoDoJogo,
      poseDe: (indice: number) => Desejado | null,
      segundos: number,
    ): void {
      relogio += segundos;
      const atrasado = continua(estado);
      if (!atrasado) sossegarPessoas(pessoas);
      for (const [indice, item] of pessoas.entries()) {
        const pose = poseDe(indice);
        if (pose && !item.mostrado) entrar(item, pose, atrasado);
        if (!item.mostrado) continue;
        passoComRitmo(item, pose, estado, segundos, relogio, indice);
        olhar(item.corpo, estado.jogador, relogio + indice, segundos);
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
        const item = convidados.get(indice) ?? vestir(quem.model, indice + pessoas.length);
        convidados.set(indice, item);
        const { corpo } = item;
        porNoLugar(corpo, estado, ponto, quem);
        cumprimentarAoChegar(item, estado);
        item.clima.sentando = quem.sentada;
        item.clima.comemorando -= segundos;
        item.clima.acenando -= segundos;
        mover(corpo, item.clima, relogio + indice);
        olhar(corpo, estado.jogador, relogio + indice, segundos);
        multidao.acrescentar(corpo);
      }
    },
    /** O corpo de quem está na tela, para o que ele leva junto. */
    corpoDe: (indice: number): Corpo | null =>
      pessoas[indice]?.mostrado ? pessoas[indice].corpo : null,
    /** Algo foi consertado: quem está perto acena. */
    acenar(estado: EstadoDoJogo): void {
      for (const item of [...pessoas, ...convidados.values()])
        if (item.mostrado && estaPerto(item, estado)) item.clima.acenando = VIEW.onda.segundos;
    },
    comemorar(): void {
      for (const item of [...pessoas, ...convidados.values()])
        item.clima.comemorando = VIEW.comemorar.segundos;
    },
  };
}

export type Moradores = ReturnType<typeof criarPessoas>;
