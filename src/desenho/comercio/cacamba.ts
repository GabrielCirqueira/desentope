// A caçamba na tela.
import { type Object3D, Vector3 } from 'three';
import { CARGA_CHEIA } from '#configuracao/comercio/queda-na-cacamba';
import { DESENHO_DA_VENDA } from '#configuracao/jogador/pontos-de-uso';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarLixoNaCacamba } from '#desenho/comercio/lixo-na-cacamba';
import { criarTampa } from '#desenho/comercio/tampa-da-cacamba';
import { criarMostradorDaVenda } from '#desenho/comercio/visor-da-venda';
import type { EstadoDaVenda } from '#regras/comercio/venda';

function pegarParte(cacamba: Object3D, nome: string): Object3D {
  const parte = cacamba.getObjectByName(nome);
  if (!parte) throw new Error(`A coleta não tem a parte ${nome}`);
  // A praça congela o que é parado; estas partes se mexem.
  parte.matrixAutoUpdate = true;
  return parte;
}

/** A cuba balança com o que cai, e o ponteiro da balança sobe. */
function criarBalanco(cuba: Object3D, ponteiro: Object3D) {
  const { assentamentoEmSegundos, bamboleiosPorSegundo, bamboleioEmRadianos, ponteiroEmRadianos } =
    DESENHO_DA_VENDA;
  let tremendo = 0;
  let forca = 1;
  let fase = 0;
  let enchimento = 0;
  return {
    empurrar(peso: number, parte: number): void {
      tremendo = assentamentoEmSegundos;
      forca = peso;
      enchimento = parte;
    },
    atualizar(dtEmSegundos: number): void {
      if (tremendo <= 0) return;
      tremendo = Math.max(0, tremendo - dtEmSegundos);
      fase += dtEmSegundos * bamboleiosPorSegundo;
      const amplitude = bamboleioEmRadianos * forca * (tremendo / assentamentoEmSegundos);
      cuba.rotation.z = Math.sin(fase * Math.PI * 2) * amplitude;
      ponteiro.rotation.z = ponteiroEmRadianos * (1 - 2 * enchimento);
      // O pai é uma parte congelada: a matriz de cada parte que se mexe é atualizada aqui.
      cuba.updateMatrixWorld(true);
      ponteiro.updateMatrixWorld(true);
    },
  };
}

/** Uma caçamba: treme com o que cai, o visor conta o dinheiro da venda e a tampa bate no fim. */
export function criarDesenhoDaCacamba(cacamba: Object3D, modelos: AcervoDeModelos) {
  const cuba = pegarParte(cacamba, 'bin');
  const ponteiro = pegarParte(cacamba, 'needle');
  const ancora = pegarParte(cacamba, 'display');
  const mostrador = criarMostradorDaVenda(ancora);
  // Antes da tampa: a medida é só da cuba.
  const lixo = criarLixoNaCacamba(cuba, modelos);
  const tampa = criarTampa(cacamba, cuba);
  ancora.updateMatrixWorld(true);
  mostrador.mostrar(0);
  const balanco = criarBalanco(cuba, ponteiro);
  let desdeMostrador = 0;

  return {
    lugar: cacamba.getWorldPosition(new Vector3()),
    pontoDaQueda: pegarParte(cacamba, 'drop-point').getWorldPosition(new Vector3()),
    /** Fim da venda: a tampa bate; com a carga cheia, mais forte, e o visor pisca. */
    batida(cheia: boolean): void {
      tampa.batida(cheia ? CARGA_CHEIA.forcaDaTampa : 1);
      lixo.encher(0);
      if (!cheia) return;
      balanco.empurrar(CARGA_CHEIA.tremorDaCacamba, 1);
      mostrador.piscar();
    },
    /** Caíram peças: balança conforme o peso, o ponteiro sobe e o lixo também. */
    pousar(parte: number, peso: number, cheio: number): void {
      balanco.empurrar(peso, parte);
      lixo.encher(cheio);
    },
    /** `sale`: a venda em curso nesta caçamba, se for a dela. */
    atualizar(venda: EstadoDaVenda | null, dtEmSegundos: number): void {
      balanco.atualizar(dtEmSegundos);
      tampa.atualizar(dtEmSegundos);
      mostrador.atualizar(dtEmSegundos);
      lixo.atualizar(dtEmSegundos);
      if (!venda) return;
      tampa.abrir();
      desdeMostrador += dtEmSegundos;
      if (desdeMostrador < DESENHO_DA_VENDA.atualizacaoDoMostradorEmSegundos) return;
      desdeMostrador = 0;
      mostrador.mostrar(Math.round(venda.dinheiro));
    },
    total: mostrador.mostrar,
    dispose(): void {
      lixo.dispose();
      mostrador.dispose();
    },
  };
}
