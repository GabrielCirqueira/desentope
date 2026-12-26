// O aviso de quando a partida salva está quebrada, antiga ou mudou.
import type { DependenciasDoFluxo } from '#aplicacao/abertura/criar-telas';
import { criarAviso } from '#interface/painel/avisos/aviso-de-qualidade';
import { t } from '#textos/textos';

/** O que houve com a partida salva. */
export type AvisoDoSalvamento = 'broken' | 'old' | 'changed' | null;

/** O que houve com a partida salva, dito uma vez, na primeira chegada ao menu. */
export function criarAvisoDoSalvamento(
  dependencias: DependenciasDoFluxo,
  jogoNovo: () => void,
): () => void {
  let tipo = dependencias.avisoDoSalvamento;
  return () => {
    if (!tipo) return;
    const recomecar = { rotulo: 'menu.newGame', run: jogoNovo } as const;
    const botoes = {
      changed: [{ rotulo: 'notice.ok' } as const],
      old: [recomecar],
      broken: [recomecar, { rotulo: 'result.menu' } as const],
    }[tipo];
    criarAviso(dependencias.ui, {
      titulo: `notice.${tipo}.title`,
      texto: t(`notice.${tipo}.text`),
      botoes,
    });
    tipo = null;
  };
}
