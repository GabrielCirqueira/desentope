import type { UpgradeId } from '#configuracao/comercio/melhorias';
import type { GariToolId, ToolId } from '#configuracao/ferramentas/comum/ferramentas';
import type { RareId } from '#configuracao/raros/raros';
import type { RegionId } from '#configuracao/regioes/regioes';

export type GameEvent =
  /** `toBackpack: false` quando paga na hora (grande, sujeira, ralo): nada voa para a mochila. */
  | { type: 'pieceRemoved'; layerIndex: number; count: number; toBackpack?: boolean }
  | { type: 'pieceHit'; layerIndex: number }
  | { type: 'targetHit'; target: number }
  | { type: 'pieceTaken'; target: number; area: number; count: number }
  | { type: 'targetCleared'; target: number }
  /** O objeto grande se soltou: o desenho o leva voando até o caminhão. */
  | { type: 'bigReleased'; target: number }
  | { type: 'areaCleared'; area: number }
  /** Uma leva do monte caiu; `collapsed`: o resto ficou solto no chão. */
  | { type: 'pileFell'; target: number; collapsed: boolean }
  | { type: 'layerCleared'; layerIndex: number }
  | { type: 'backpackFull' }
  | { type: 'plugPulled' }
  | { type: 'finaleEnded' }
  /** O aluguel de uma barraca da feira foi recebido. */
  | { type: 'stallRent'; money: number }
  /** A feira ou o parque ficou limpo (todas as áreas). */
  | { type: 'regionCleaned'; region: string }
  /** A muda recém-plantada foi regada com a mangueira. */
  | { type: 'plantStrike' }
  | { type: 'plantWatered'; index: number; money: number }
  /** O objeto grande guardava dinheiro. */
  | { type: 'bigBonus'; money: number; x: number; z: number }
  /** Usou um brinquedo do parque (`id`: o lugar do mapa ou o coreto). */
  | { type: 'toyUsed'; id: string }
  /** As três regiões estão limpas: a cidade toda. `perfect`: e tudo consertado, aberto e plantado. */
  | { type: 'cityCleaned'; perfect: boolean }
  | { type: 'cityParty'; perfect: boolean }
  | { type: 'rareRevealed'; id: RareId }
  | { type: 'rareCollected'; id: RareId; money: number; key?: string }
  /** Acabou ou parou uma venda. `bonus`: a parte a mais por vir com a mochila ou o carrinho cheio. */
  | {
      type: 'sold';
      money: number;
      pieces: number;
      bonus: number;
      load: 'part' | 'backpack' | 'cart';
    }
  /** Peças caíram na caçamba neste passo; `share` é o quanto da venda já caiu. */
  | { type: 'saleLanded'; pieces: number; share: number }
  | { type: 'upgradeBought'; upgrade: UpgradeId; level: number }
  | { type: 'toolChanged'; tool: ToolId }
  | { type: 'regionEntered'; region: RegionId }
  /** Comprou a ferramenta (nível 1) ou subiu o nível dela. */
  | { type: 'toolBought'; tool: GariToolId; level: number }
  /** Usou o botão com a ferramenta errada para o alvo mirado. */
  | { type: 'wrongTool'; need: GariToolId }
  /** Clicou num monte do concreto antes da hora (D8). */
  | { type: 'targetLocked'; target: number }
  /** O gancho saiu da mão (`target` -1: para o vazio) e o gancho prendeu. */
  | { type: 'hookThrown'; target: number }
  | { type: 'hookStuck'; target: number }
  /** A pá jogou: na faixa (o dobro), fora dela (metade) ou sozinha, no fim. */
  | {
      type: 'shovelThrown';
      quality: 'good' | 'miss' | 'auto';
      charge: number;
      pieces: number;
      /** Foi direto para esta caçamba (nível 15). */
      dumpster: { x: number; z: number } | null;
    }
  /** O machado ou a marreta encostou no alvo; `pieces` é quantas saíram. */
  | { type: 'swingStruck'; tool: 'axe' | 'sledgehammer'; target: number; pieces: number }
  /** Marreta 20: a rachadura correu a partir daqui, nesta direção. */
  | { type: 'crackRan'; x: number; y: number; z: number; yaw: number }
  /** A mangueira terminou de lavar um monte. */
  | { type: 'pileWashed'; target: number }
  /** Rastelo solto: quantas folhas entraram na mochila, quantas caíram e o extra por estar cheio. */
  | { type: 'rakeReleased'; stored: number; spilled: number; money: number }
  /** Pegador: a peça de número `step` da sequência (a nota sobe). */
  | { type: 'combo'; step: number }
  | { type: 'repairDone'; index: number; tip: number; kind: 'repair' | 'stall' | 'plant' | 'toy' }
  /** O pé de cabra fazendo força na tábua da vez. */
  | { type: 'shopStrain'; index: number }
  /** Uma tábua da porta de aço saiu (`plank` de 1 a 3). */
  | { type: 'shopPlank'; index: number; plank: number }
  | { type: 'shopOpened'; index: number }
  | { type: 'regionOpened'; region: RegionId }
  | { type: 'regionEnter'; region: RegionId }
  | { type: 'rentPaid'; index: number; money: number }
  | { type: 'requestOffered'; rule: number }
  | { type: 'requestAccepted'; rule: number }
  | { type: 'tomatoPicked' }
  | { type: 'requestDone'; rule: number; money: number }
  | { type: 'dogFound' }
  | { type: 'dogBarked' }
  | { type: 'petted'; pet: 'dog' | 'cat' };
