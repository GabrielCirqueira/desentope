import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import type {
  IdDaFerramenta,
  IdDaFerramentaDeGari,
} from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDoRaro } from '#configuracao/raros/raros';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

export type EventoDoJogo =
  /** `toBackpack: false` quando paga na hora (grande, sujeira, ralo): nada voa para a mochila. */
  | { type: 'pieceRemoved'; indiceDaArea: number; quantidade: number; paraMochila?: boolean }
  | { type: 'pieceHit'; indiceDaArea: number }
  | { type: 'targetHit'; alvo: number }
  | { type: 'pieceTaken'; alvo: number; area: number; quantidade: number }
  | { type: 'targetCleared'; alvo: number }
  /** O objeto grande se soltou: o desenho o leva voando até o caminhão. */
  | { type: 'bigReleased'; alvo: number }
  | { type: 'areaCleared'; area: number }
  /** Uma leva do monte caiu; `collapsed`: o resto ficou solto no chão. */
  | { type: 'pileFell'; alvo: number; desabou: boolean }
  | { type: 'layerCleared'; indiceDaArea: number }
  | { type: 'backpackFull' }
  | { type: 'plugPulled' }
  | { type: 'finaleEnded' }
  /** O aluguel de uma barraca da feira foi recebido. */
  | { type: 'stallRent'; dinheiro: number }
  /** A feira ou o parque ficou limpo (todas as áreas). */
  | { type: 'regionCleaned'; regiao: string }
  /** A muda recém-plantada foi regada com a mangueira. */
  | { type: 'plantStrike' }
  | { type: 'plantWatered'; indice: number; dinheiro: number }
  /** O objeto grande guardava dinheiro. */
  | { type: 'bigBonus'; dinheiro: number; x: number; z: number }
  /** Usou um brinquedo do parque (`id`: o lugar do mapa ou o coreto). */
  | { type: 'toyUsed'; id: string }
  /** As três regiões estão limpas: a cidade toda. `perfect`: e tudo consertado, aberto e plantado. */
  | { type: 'cityCleaned'; perfeito: boolean }
  | { type: 'cityParty'; perfeito: boolean }
  | { type: 'rareRevealed'; id: IdDoRaro }
  | { type: 'rareCollected'; id: IdDoRaro; dinheiro: number; chave?: string }
  /** Acabou ou parou uma venda. `bonus`: a parte a mais por vir com a mochila ou o carrinho cheio. */
  | {
      type: 'sold';
      dinheiro: number;
      pecas: number;
      bonus: number;
      carga: 'part' | 'backpack' | 'cart';
    }
  /** Peças caíram na caçamba neste passo; `share` é o quanto da venda já caiu. */
  | { type: 'saleLanded'; pecas: number; parte: number }
  | { type: 'upgradeBought'; melhoria: IdDaMelhoria; nivel: number }
  | { type: 'toolChanged'; ferramenta: IdDaFerramenta }
  | { type: 'regionEntered'; regiao: IdDaRegiao }
  /** Comprou a ferramenta (nível 1) ou subiu o nível dela. */
  | { type: 'toolBought'; ferramenta: IdDaFerramentaDeGari; nivel: number }
  /** Usou o botão com a ferramenta errada para o alvo mirado. */
  | { type: 'wrongTool'; precisar: IdDaFerramentaDeGari }
  /** Clicou num monte do concreto antes da hora (D8). */
  | { type: 'targetLocked'; alvo: number }
  /** O gancho saiu da mão (`target` -1: para o vazio) e o gancho prendeu. */
  | { type: 'hookThrown'; alvo: number }
  | { type: 'hookStuck'; alvo: number }
  /** A pá jogou: na faixa (o dobro), fora dela (metade) ou sozinha, no fim. */
  | {
      type: 'shovelThrown';
      quality: 'good' | 'miss' | 'auto';
      carga: number;
      pecas: number;
      /** Foi direto para esta caçamba (nível 15). */
      cacamba: { x: number; z: number } | null;
    }
  /** O machado ou a marreta encostou no alvo; `pieces` é quantas saíram. */
  | { type: 'swingStruck'; ferramenta: 'axe' | 'sledgehammer'; alvo: number; pecas: number }
  /** Marreta 20: a rachadura correu a partir daqui, nesta direção. */
  | { type: 'crackRan'; x: number; y: number; z: number; giro: number }
  /** A mangueira terminou de lavar um monte. */
  | { type: 'pileWashed'; alvo: number }
  /** Rastelo solto: quantas folhas entraram na mochila, quantas caíram e o extra por estar cheio. */
  | { type: 'rakeReleased'; guardado: number; derramado: number; dinheiro: number }
  /** Pegador: a peça de número `step` da sequência (a nota sobe). */
  | { type: 'combo'; passo: number }
  | {
      type: 'repairDone';
      indice: number;
      ponta: number;
      tipo: 'repair' | 'stall' | 'plant' | 'toy';
    }
  /** O pé de cabra fazendo força na tábua da vez. */
  | { type: 'shopStrain'; indice: number }
  /** Uma tábua da porta de aço saiu (`plank` de 1 a 3). */
  | { type: 'shopPlank'; indice: number; plank: number }
  | { type: 'shopOpened'; indice: number }
  | { type: 'regionOpened'; regiao: IdDaRegiao }
  | { type: 'regionEnter'; regiao: IdDaRegiao }
  | { type: 'rentPaid'; indice: number; dinheiro: number }
  | { type: 'requestOffered'; regra: number }
  | { type: 'requestAccepted'; regra: number }
  | { type: 'tomatoPicked' }
  | { type: 'requestDone'; regra: number; dinheiro: number }
  | { type: 'dogFound' }
  | { type: 'dogBarked' }
  | { type: 'petted'; bicho: 'dog' | 'cat' };
