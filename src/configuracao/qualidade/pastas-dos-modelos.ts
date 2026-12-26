// As pastas de modelos de `public/` e de onde vem o modelo que uma delas não tem.

/** Todas têm os mesmos nomes, partes e encaixes: só o desenho muda. */
export type DirecaoDosModelos = 'models' | 'models-light' | 'models-detail' | 'models-detail-far';

/** Modelos do jogo antigo que não ganharam versão detalhada. */
const SEM_DETALHE =
  /^(clog\/layer-|drains\/clog-|scenery\/(building-[abc]|platform|plaza-floor|sidewalk)\b)/;

/** Pastas em que o detalhado não tem versão de longe: usa-se a de perto. */
const SEM_LONGE = /^(tools|rares|dirt|drains|clog)\//;

/** A pasta em que este modelo existe de verdade. */
export function pastaDoModelo(pedida: DirecaoDosModelos, caminho: string): DirecaoDosModelos {
  const longe = pedida === 'models-detail-far';
  if (!longe && pedida !== 'models-detail') return pedida;
  if (SEM_DETALHE.test(caminho)) return longe ? 'models-light' : 'models';
  return longe && SEM_LONGE.test(caminho) ? 'models-detail' : pedida;
}
