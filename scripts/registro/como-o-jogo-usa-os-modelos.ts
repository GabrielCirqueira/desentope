// O trecho fixo do documento dos modelos: como as duas pastas são usadas.

export const COMO_O_JOGO_USA: readonly string[] = [
  '## Como o jogo usa as duas pastas',
  '',
  '- `public/models/` é o original (alvos vistos de perto, ferramentas, raros, estações). `public/models-light/` é o leve, com os mesmos nomes, partes e encaixes.',
  "- `src/configuracao/qualidade/niveis.ts` aponta `modelsDir: 'models'` nos três níveis (Leve, Normal, Alta): a pasta do nível é sempre a normal. A leve é carregada à parte (`carregarLuz`, em `src/desenho/cena/modelos/carregador.ts`).",
  '- Carga na abertura (`src/aplicacao/abertura/modelos-usados.ts`): a pasta normal recebe as camadas, ferramentas, raros, alvos e ferramentas de chão; a leve recebe os alvos com detalhe e o mapa da praça. O mapa só existe na versão leve: a normal dele não é carregada.',
  '- O mapa (`src/desenho/regioes/mapa.ts`) desenha **sempre a leve**. Solto, monte e objeto grande (`src/desenho/lixo/alvos/reservas-dos-alvos.ts`) usam a leve de longe e a normal dentro de `normalDrawMeters` (5, 9 ou 25 m por nível). Sujeira e ralo ficam na normal.',
  '',
];
