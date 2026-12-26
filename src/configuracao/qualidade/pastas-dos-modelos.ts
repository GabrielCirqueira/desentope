// As pastas de modelos de `public/` que o jogo carrega e de onde vem o modelo sem versão de longe.

/** Todas têm os mesmos nomes, partes e encaixes: só o desenho muda. */
export type DirecaoDosModelos =
  'models-light' | 'models-detail' | 'models-detail-far' | 'models-ultra' | 'models-ultra-far';

/** Modelos que não têm versão de longe: usa-se a de perto do próprio nível. */
const SEM_LONGE =
  /^((tools|rares|dirt|drains|clog)\/|scenery\/(building-[abc]|platform|plaza-floor|sidewalk)\b)/;

const PERTO_DE: Partial<Record<DirecaoDosModelos, DirecaoDosModelos>> = {
  'models-detail-far': 'models-detail',
  'models-ultra-far': 'models-ultra',
};

/** A pasta em que este modelo existe de verdade. */
export function pastaDoModelo(pedida: DirecaoDosModelos, caminho: string): DirecaoDosModelos {
  return (SEM_LONGE.test(caminho) && PERTO_DE[pedida]) || pedida;
}
