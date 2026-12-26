// O que a praça faz em resposta: o caminhão, o tranco e a marca dos montes.
import type { Scene } from 'three';
import { QUEDA_DO_MONTE } from '#configuracao/lixo/queda-do-monte';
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
  let restante = 0;
  const {
    balancoDoCaminhaoEmRadianos,
    balancoDoCaminhaoEmSegundos,
    ondasDoBalancoDoCaminhaoPorSegundo,
  } = SENSACAO.big;
  return {
    bater(): void {
      restante = balancoDoCaminhaoEmSegundos;
    },
    atualizar(dtEmSegundos: number): void {
      if (!caminhao || restante <= 0) return;
      restante = Math.max(0, restante - dtEmSegundos);
      const onda = Math.sin(restante * ondasDoBalancoDoCaminhaoPorSegundo * Math.PI * 2);
      caminhao.rotation.z =
        onda * balancoDoCaminhaoEmRadianos * (restante / balancoDoCaminhaoEmSegundos);
      caminhao.updateMatrix();
      caminhao.updateMatrixWorld(true);
    },
  };
}

/** O tranco do desabamento: por um instante o desenho não anda. */
function criarCongelamento() {
  let restante = 0;
  let espera = 0;
  let forca = 1;
  return {
    definirEscala(valor: number): void {
      forca = valor;
    },
    reagir(evento: EventoDoJogo): void {
      if (evento.type === 'monteCaiu' && evento.desabou && forca > 0) {
        restante = SENSACAO.congelamentoDoDesabamentoEmSegundos;
        espera = QUEDA_DO_MONTE.avisoDaQuedaEmSegundos;
      }
    },
    /** Verdadeiro enquanto o desenho deve ficar parado. */
    seguradas(dtEmSegundos: number): boolean {
      espera -= dtEmSegundos;
      if (restante <= 0 || espera > 0) return false;
      restante -= dtEmSegundos;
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
