// O trecho fixo do documento dos modelos: como as seis pastas são usadas.

export const COMO_O_JOGO_USA: readonly string[] = [
  '## Como o jogo usa as pastas',
  '',
  '| Nível | De perto | De longe |',
  '|---|---|---|',
  '| Leve | `public/models-light/` | a mesma |',
  '| Normal | `public/models-detail/` | `public/models-detail-far/` |',
  '| Ultra | `public/models-ultra/` | `public/models-ultra-far/` |',
  '| nenhum | `public/models/` | |',
  '',
  '- `public/models/` é o conjunto antigo. Fica no disco, mas nenhum nível o carrega.',
  '- O mesmo modelo tem o mesmo nome, as mesmas partes e os mesmos encaixes em todas. O código pede pelo nome.',
  '- Quem não tem versão de longe usa a de perto do próprio nível, pela regra de `src/configuracao/qualidade/pastas-dos-modelos.ts`.',
  '- O que o jogo carrega sai de `src/aplicacao/abertura/modelos-usados.ts` e, na feira e no parque, de `pegarModelosDaRegiao`.',
  '- Qual arquivo cada nível desenha, modelo por modelo: [gráficos](../funcionalidades/graficos.md#cada-modelo-em-cada-nível).',
  '',
];
