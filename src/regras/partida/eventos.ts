// O que o jogo avisa que aconteceu.

import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import type {
  IdDaFerramenta,
  IdDaFerramentaDeGari,
} from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDoMorador } from '#configuracao/moradores/moradores';
import type { IdDoRaro } from '#configuracao/raros/raros';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

export type EventoDoJogo =
  /** `paraMochila: false` quando paga na hora (grande, sujeira, ralo): nada voa para a mochila. */
  | { type: 'pecaTirada'; indiceDaArea: number; quantidade: number; paraMochila?: boolean }
  | { type: 'pecaAtingida'; indiceDaArea: number }
  | { type: 'alvoAtingido'; alvo: number }
  | { type: 'pecaLevada'; alvo: number; area: number; quantidade: number }
  | { type: 'alvoLimpo'; alvo: number }
  /** O objeto grande se soltou: o desenho o leva voando até o caminhão. */
  | { type: 'grandeSolto'; alvo: number }
  | { type: 'areaLimpa'; area: number }
  /** Uma leva do monte caiu; `collapsed`: o resto ficou solto no chão. */
  /** O ralo abrindo: 1 a grade levanta, 2 a sujeira espirra, 3 a água desce. */
  | { type: 'trancoDoRalo'; alvo: number; passo: number }
  | { type: 'monteCaiu'; alvo: number; leva: number; desabou: boolean }
  | { type: 'areaEsvaziada'; indiceDaArea: number }
  /** Um lixo aonde ninguém chega contou como limpo: é defeito do mapa. */
  | { type: 'restoSemAcesso'; alvo: number; x: number; z: number }
  | { type: 'mochilaCheia' }
  /** A mochila cheia esvaziou no carrinho: quantas peças de cada área voaram. */
  | { type: 'mochilaNoCarrinho'; porArea: readonly number[] }
  | { type: 'tampaoPuxado' }
  | { type: 'finalAcabou' }
  | { type: 'cenaDaRegiaoAcabou' }
  /** O aluguel de uma barraca da feira foi recebido. */
  | { type: 'aluguelDaBarraca'; dinheiro: number }
  /** A feira ou o parque ficou limpo (todas as áreas). */
  | { type: 'regiaoLimpa'; regiao: string }
  /** A muda recém-plantada foi regada com a mangueira. */
  | { type: 'plantioBatida' }
  /** Um dos três tempos do conserto. */
  | { type: 'pecaEncaixada' }
  | { type: 'plantaRegada'; indice: number; dinheiro: number }
  /** O objeto grande guardava dinheiro. */
  | { type: 'bonusDoGrande'; dinheiro: number; x: number; z: number }
  /** Usou um brinquedo do parque (`id`: o lugar do mapa ou o coreto). */
  | { type: 'brinquedoUsado'; id: string }
  /** As três regiões estão limpas: a cidade toda. `perfect`: e tudo consertado, aberto e plantado. */
  | { type: 'cidadeLimpa'; perfeito: boolean }
  | { type: 'festaDaCidade'; perfeito: boolean }
  | { type: 'raroRevelado'; id: IdDoRaro }
  | { type: 'raroColetado'; id: IdDoRaro; dinheiro: number; chave?: string }
  /** Acabou ou parou uma venda. `bonus`: a parte a mais por vir com a mochila ou o carrinho cheio. */
  | {
      type: 'vendido';
      dinheiro: number;
      pecas: number;
      bonus: number;
      carga: 'part' | 'backpack' | 'cart';
    }
  /** Peças caíram na caçamba neste passo; `share` é o quanto da venda já caiu. */
  /** `parte`: da venda. `cheio`: o quanto já caiu, medido em mochilas cheias. */
  | { type: 'vendaCaiu'; pecas: number; parte: number; area: number; cheio: number }
  | { type: 'melhoriaComprada'; melhoria: IdDaMelhoria; nivel: number }
  | { type: 'ferramentaTrocada'; ferramenta: IdDaFerramenta }
  | { type: 'entrouNaRegiao'; regiao: IdDaRegiao; primeiraVez: boolean }
  /** Comprou a ferramenta (nível 1) ou subiu o nível dela. */
  /** Liberou ferramenta ou o limite de nível subiu. */
  | { type: 'barracaComNovidade'; ferramentas: IdDaFerramentaDeGari[]; subiuONivel: boolean }
  | { type: 'ferramentaComprada'; ferramenta: IdDaFerramentaDeGari; nivel: number }
  /** Usou o botão com a ferramenta errada para o alvo mirado. */
  | { type: 'ferramentaErrada'; precisar: IdDaFerramentaDeGari }
  /** Clicou num monte do concreto antes da hora. */
  | { type: 'alvoPreso'; alvo: number }
  /** O gancho saiu da mão (`target` -1: para o vazio) e o gancho prendeu. */
  | { type: 'ganchoJogado'; alvo: number }
  | { type: 'ganchoPreso'; alvo: number }
  /** O tranco do gancho num objeto grande, com o quanto a corda estava esticada. */
  | { type: 'trancoDado'; alvo: number; qualidade: 'good' | 'miss' | 'auto'; carga: number }
  /** O objeto grande se arrastou um pouco: na primeira, na segunda ou na terceira vez. */
  | { type: 'grandeCedeu'; alvo: number; etapa: number }
  /** A pá jogou: na faixa (o dobro), fora dela (metade) ou sozinha, no fim. */
  | {
      type: 'paJogada';
      qualidade: 'good' | 'miss' | 'auto';
      carga: number;
      pecas: number;
      /** Foi direto para esta caçamba (nível 15). */
      cacamba: { x: number; z: number } | null;
    }
  /** O machado ou a marreta encostou no alvo; `pieces` é quantas saíram. */
  | { type: 'golpeAcertou'; ferramenta: 'axe' | 'sledgehammer'; alvo: number; pecas: number }
  /** Marreta 20: a rachadura correu a partir daqui, nesta direção. */
  | { type: 'rachaduraCorreu'; x: number; y: number; z: number; giro: number }
  /** A mangueira terminou de lavar um monte. */
  | { type: 'monteLavado'; alvo: number }
  /** Rastelo solto: quantas folhas entraram na mochila, quantas caíram e o extra por estar cheio. */
  | { type: 'rasteloSolto'; guardado: number; derramado: number; dinheiro: number }
  /** Pegador: a peça de número `step` da sequência (a nota sobe). */
  | { type: 'sequencia'; passo: number }
  | {
      type: 'consertoPronto';
      indice: number;
      ponta: number;
      tipo: 'repair' | 'stall' | 'plant' | 'toy';
    }
  /** Um bloco de 1 m do piso ficou limpo; de seguida, `nota` sobe de 0 a 7. */
  | { type: 'blocoLimpo'; x: number; z: number; nota: number }
  /** O pé de cabra fazendo força na tábua da vez. */
  | { type: 'lojaForcada'; indice: number }
  /** Uma tábua da porta de aço saiu (`plank` de 1 a 3). */
  | { type: 'tabuaDaLoja'; indice: number; tabua: number }
  | { type: 'lojaAberta'; indice: number }
  | { type: 'regiaoAberta'; regiao: IdDaRegiao }
  | { type: 'passarPeloPortao'; regiao: IdDaRegiao }
  | { type: 'aluguelPago'; indice: number; dinheiro: number }
  /** Um passo do capítulo que está no cartão acabou, e o seguinte entra. */
  | { type: 'passoPronto'; regiao: IdDaRegiao; area: number }
  /** Um capítulo acabou: área limpa, ralo aberto e tudo dela consertado. */
  /** Um objetivo do capítulo acabou e pagou a parte dele; o último sai em `capituloPronto`. */
  | { type: 'objetivoPago'; regiao: IdDaRegiao; area: number; dinheiro: number }
  | { type: 'capituloPronto'; regiao: IdDaRegiao; area: number; dinheiro: number }
  | { type: 'pedidoOferecido'; regra: number }
  | { type: 'pedidoAceito'; regra: number }
  | { type: 'tomateCatado' }
  | { type: 'pedidoCumprido'; regra: number; dinheiro: number; mandante: IdDoMorador | null }
  | { type: 'cachorroEncontrado' }
  | { type: 'cachorroLatiu' }
  | { type: 'bichoAcariciado'; bicho: 'dog' | 'cat' };
