// O que a praça faz em resposta: o caminhão, o tranco e a marca dos montes.
import type { Scene } from 'three';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import { criarDesenhoDoRalo } from '#desenho/agua/ralo';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarMarcasDoMonte } from '#desenho/lixo/montes/marca-do-monte';
import { criarVidaDoAmbiente } from '#desenho/praca/vida-que-volta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** O caminhão balança quando um objeto grande cai nele. */
function criarBalancoDoCaminhao(cena: Scene) {
  const caminhao = cena.getObjectByName('vacuum-truck');
  let esquerda = 0;
  const {
    balancoDoCaminhaoEmRadianos,
    balancoDoCaminhaoEmSegundos,
    ondasDoBalancoDoCaminhaoPorSegundo,
  } = SENSACAO.big;
  return {
    bater(): void {
      esquerda = balancoDoCaminhaoEmSegundos;
    },
    atualizar(dtEmSegundos: number): void {
      if (!caminhao || esquerda <= 0) return;
      esquerda = Math.max(0, esquerda - dtEmSegundos);
      const onda = Math.sin(esquerda * ondasDoBalancoDoCaminhaoPorSegundo * Math.PI * 2);
      caminhao.rotation.z =
        onda * balancoDoCaminhaoEmRadianos * (esquerda / balancoDoCaminhaoEmSegundos);
      caminhao.updateMatrix();
      caminhao.updateMatrixWorld(true);
    },
  };
}

/** O tranco do desabamento: por um instante o desenho não anda. */
function criarCongelamento() {
  let esquerda = 0;
  let forca = 1;
  return {
    definirEscala(valor: number): void {
      forca = valor;
    },
    reagir(evento: EventoDoJogo): void {
      if (evento.type === 'monteCaiu' && evento.desabou && forca > 0)
        esquerda = SENSACAO.congelamentoDoDesabamentoEmSegundos;
    },
    /** Verdadeiro enquanto o desenho deve ficar parado. */
    seguradas(dtEmSegundos: number): boolean {
      if (esquerda <= 0) return false;
      esquerda -= dtEmSegundos;
      return true;
    },
  };
}

export function criarImpactos(cena: Scene, modelos: AcervoDeModelos) {
  const caminhao = criarBalancoDoCaminhao(cena);
  const congelamento = criarCongelamento();
  const marcas = criarMarcasDoMonte(cena);
  const ralos = criarDesenhoDoRalo(cena, modelos);
  const vida = criarVidaDoAmbiente(cena, modelos);
  return {
    aguaEmMetros: ralos.regar,
    /** O objeto grande pousou no caminhão. */
    batidaDoCaminhao: caminhao.bater,
    /** Verdadeiro enquanto o desenho deve ficar parado. */
    seguradas: congelamento.seguradas,
    definirEscalaDoTremor: congelamento.definirEscala,
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      congelamento.reagir(evento);
      ralos.reagir(evento, estado);
    },
    atualizar(estado: EstadoDoJogo, aguaEmMetros: number, dtEmSegundos: number): void {
      caminhao.atualizar(dtEmSegundos);
      marcas.atualizar(estado.alvos, aguaEmMetros);
      ralos.atualizar(estado, dtEmSegundos);
      vida(estado, dtEmSegundos);
    },
  };
}
