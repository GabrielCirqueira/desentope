// Quem anda pela cidade: chega pelo canto da rua, olha, acena, comemora e senta.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import {
  type COMPANHIA,
  DESENHO_DOS_MORADORES as VIEW,
} from '#configuracao/moradores/moradores-na-tela';
import { mover, olharParaJogador } from '#desenho/moradores/movimentos';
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

interface Aceno {
  /** Quanto falta para alguém poder acenar de novo. */
  esperaEmSegundos: number;
}

/** Quem está parado perto da pessoa acena, um de cada vez. */
function cumprimentar(aceno: Aceno, item: Pessoa, estado: EstadoDoJogo): void {
  const { corpo, clima } = item;
  if (aceno.esperaEmSegundos > 0 || clima.andando || clima.comemorando > 0) return;
  if (Math.hypot(estado.jogador.x - corpo.x, estado.jogador.z - corpo.z) > VIEW.onda.metros) return;
  clima.acenando = VIEW.onda.segundos;
  aceno.esperaEmSegundos = VIEW.onda.intervaloEmSegundos;
}

/** Um quadro de quem já apareceu: anda, gasta o aceno e a festa, e acena de novo. */
function passo(
  aceno: Aceno,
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
  else cumprimentar(aceno, item, estado);
}

/** Anda e mexe pernas e braços; quem corre balança mais depressa. */
function passoComRitmo(
  aceno: Aceno,
  item: Pessoa,
  pose: Desejado | null,
  estado: EstadoDoJogo,
  segundos: number,
  relogio: number,
  indice: number,
) {
  passo(aceno, item, pose, estado, segundos);
  const ritmo = pose?.correndo ? VIEW.golpeDaCorridaMaisRapido : 1;
  mover(item.corpo, item.clima, relogio * ritmo + indice);
}

export function criarPessoas(modelos: readonly NomeDoModelo[]) {
  const pessoas = modelos.map(pessoa);
  const convidados = new Map<number, Pessoa>();
  let relogio = 0;
  const aceno: Aceno = { esperaEmSegundos: 0 };
  // Cada partida aberta traz uma lista de alvos nova; o objeto do estado é sempre o mesmo.
  let carregado: EstadoDoJogo['alvos'] | null = null;

  return {
    andar(
      multidao: Multidao,
      estado: EstadoDoJogo,
      poseDe: (indice: number) => Desejado | null,
      segundos: number,
    ): void {
      relogio += segundos;
      aceno.esperaEmSegundos -= segundos;
      const atrasado = carregado === estado.alvos;
      if (!atrasado) {
        aceno.esperaEmSegundos = 0;
        sossegarPessoas(pessoas);
      }
      carregado = estado.alvos;
      for (const [indice, item] of pessoas.entries()) {
        const pose = poseDe(indice);
        if (pose && !item.mostrado) entrar(item, pose, atrasado);
        if (!item.mostrado) continue;
        passoComRitmo(aceno, item, pose, estado, segundos, relogio, indice);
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
