// Liga o controle às telas abertas. No jogo (sem tela), quem lê o controle são as regras.

import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import { CONTROLE } from '#configuracao/entrada/controle';
import { vigiarAparelho } from '#entrada/aparelho-em-uso';
import { type AcaoDoMenu, escutarControleDoMenu } from '#entrada/controle/controle-nos-menus';
import {
  abrirEscopo,
  ajustarDeslizante,
  fundoDoClique,
  moverFoco,
  trocarAba,
} from '#interface/telas/comum/andar-sem-mouse';

export function comecarControleDoMenu(raiz: HTMLElement, telas: Telas): void {
  vigiarAparelho();
  const mover = (escopo: HTMLElement, passo: number) => moverFoco(escopo, passo);
  const acoes: Record<AcaoDoMenu, (escopo: HTMLElement) => void> = {
    up: (escopo) => mover(escopo, -1),
    down: (escopo) => mover(escopo, 1),
    left: (escopo) => {
      if (!ajustarDeslizante(-1)) mover(escopo, -1);
    },
    right: (escopo) => {
      if (!ajustarDeslizante(1)) mover(escopo, 1);
    },
    confirm: (escopo) => {
      const ativo = document.activeElement;
      if (ativo instanceof HTMLElement && escopo.contains(ativo)) ativo.click();
      else mover(escopo, 1);
    },
    back: (escopo) => {
      // Um aviso só se fecha pelos botões dele.
      if (escopo.classList.contains('aviso-central')) return;
      if (!fundoDoClique(escopo)) telas.fundo();
    },
    prevTab: (escopo) => trocarAba(escopo, -1),
    nextTab: (escopo) => trocarAba(escopo, 1),
  };
  escutarControleDoMenu(CONTROLE, (acao) => {
    const escopo = abrirEscopo(raiz);
    if (escopo) acoes[acao](escopo);
  });
}
