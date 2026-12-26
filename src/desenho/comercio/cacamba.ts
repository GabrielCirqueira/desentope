// A caçamba na tela.
import { type Object3D, Vector3 } from 'three';
import { DESENHO_DA_VENDA } from '#configuracao/jogador/pontos-de-uso';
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

/** Uma caçamba: treme com o que cai, o visor conta o dinheiro da venda e a tampa bate no fim. */
export function criarDesenhoDaCacamba(cacamba: Object3D) {
  const cuba = pegarParte(cacamba, 'bin');
  const ponteiro = pegarParte(cacamba, 'needle');
  const ancora = pegarParte(cacamba, 'display');
  const mostrador = criarMostradorDaVenda(ancora);
  const tampa = criarTampa(cacamba, cuba);
  ancora.updateMatrixWorld(true);
  mostrador.mostrar(0);
  let tremendo = 0;
  let fase = 0;
  let enchimento = 0;
  let desdeMostrador = 0;

  const tremer = (dtEmSegundos: number): void => {
    if (tremendo <= 0) return;
    tremendo = Math.max(0, tremendo - dtEmSegundos);
    fase += dtEmSegundos * DESENHO_DA_VENDA.bamboleiosPorSegundo;
    cuba.rotation.z =
      Math.sin(fase * Math.PI * 2) *
      DESENHO_DA_VENDA.bamboleioEmRadianos *
      (tremendo / DESENHO_DA_VENDA.assentamentoEmSegundos);
    ponteiro.rotation.z = DESENHO_DA_VENDA.ponteiroEmRadianos * (1 - 2 * enchimento);
    // O pai é uma parte congelada: a matriz de cada parte que se mexe é atualizada aqui.
    cuba.updateMatrixWorld(true);
    ponteiro.updateMatrixWorld(true);
  };

  return {
    lugar: cacamba.getWorldPosition(new Vector3()),
    pontoDaQueda: pegarParte(cacamba, 'drop-point').getWorldPosition(new Vector3()),
    batida: tampa.batida,
    /** Caíram peças: treme e o ponteiro sobe. */
    pousar(parte: number): void {
      tremendo = DESENHO_DA_VENDA.assentamentoEmSegundos;
      enchimento = parte;
    },
    /** `sale`: a venda em curso nesta caçamba, se for a dela. */
    atualizar(venda: EstadoDaVenda | null, dtEmSegundos: number): void {
      tremer(dtEmSegundos);
      tampa.atualizar(dtEmSegundos);
      if (!venda) return;
      tampa.abrir();
      desdeMostrador += dtEmSegundos;
      if (desdeMostrador < DESENHO_DA_VENDA.atualizacaoDoMostradorEmSegundos) return;
      desdeMostrador = 0;
      mostrador.mostrar(Math.round(venda.dinheiro));
    },
    total: mostrador.mostrar,
    dispose: mostrador.dispose,
  };
}
