// O trecho fixo do documento dos modelos: como as quatro pastas são usadas.

export const COMO_O_JOGO_USA: readonly string[] = [
  '## Como o jogo usa as quatro pastas',
  '',
  '| Par | De perto | De longe | Níveis |',
  '|---|---|---|---|',
  '| antigo | `public/models/` | `public/models-light/` | Leve |',
  '| detalhado | `public/models-detail/` | `public/models-detail-far/` | Normal, Alto e Ultra |',
  '',
  '- O mesmo modelo tem o mesmo nome, as mesmas partes e os mesmos encaixes nas quatro. O código pede pelo nome.',
  '- O que falta numa pasta detalhada vem de outra, pela regra de `src/configuracao/qualidade/pastas-dos-modelos.ts`.',
  '- O que o jogo carrega sai de `src/aplicacao/abertura/modelos-usados.ts` e, na feira e no parque, de `pegarModelosDaRegiao`.',
  '- Qual arquivo cada nível desenha, modelo por modelo: [gráficos](../funcionalidades/graficos.md#cada-modelo-em-cada-nível).',
  '',
];
