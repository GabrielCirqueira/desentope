// Quem mostra a região em que a pessoa está (lote 10, tópico 184): a praça fica escondida enquanto
// se está fora, e a região de fora se monta ao entrar e se solta ao sair.
import { Group, type Object3D, type Scene } from 'three';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { manterParaForaDeReflexo } from '#desenho/cena/instancias/pecas-em-lote';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  criarDesenhoDaRegiao,
  type DesenhoDaRegiao,
  pegarModelosDaRegiao,
} from '#desenho/regioes/regiao';
import type { EstadoDoJogo } from '#regras/partida/estado';

export interface AnfitriaoDaRegiao {
  /** Acerta o que se vê para a região do estado; não faz nada se for a mesma. */
  mostrar(regiao: IdDaRegiao): void;
  /** A região de fora anima o que tem (barracas, árvores). */
  atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void;
  /** Carrega o que a região pede, antes de se entrar nela. */
  preparar(regiao: IdDaRegiao): Promise<void>;
}

export function criarAnfitriaoDaRegiao(
  cena: Scene,
  modelos: AcervoDeModelos,
  praca: readonly Object3D[],
): AnfitriaoDaRegiao {
  // Os objetos da praça ligam e desligam o próprio `visible` a cada quadro (água, distância): quem
  // some com ela de vez é o grupo que os guarda.
  const raiz = new Group();
  raiz.name = 'praca';
  raiz.add(...praca);
  cena.add(raiz);
  if (!modelos.sombrasDoDetalhe) manterParaForaDeReflexo(raiz);
  let mostrado: IdDaRegiao = 'plaza';
  let desenho: DesenhoDaRegiao | null = null;
  return {
    mostrar(regiao) {
      if (regiao === mostrado) return;
      desenho?.dispose();
      desenho = regiao === 'plaza' ? null : criarDesenhoDaRegiao(cena, modelos, regiao);
      raiz.visible = regiao === 'plaza';
      modelos.usarChaoDaRegiao(regiao);
      mostrado = regiao;
    },
    atualizar: (estado, dt) => desenho?.atualizar(estado, dt),
    preparar: (regiao) => modelos.carregarRegiao(regiao, pegarModelosDaRegiao(regiao)),
  };
}
