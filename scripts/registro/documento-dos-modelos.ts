// Gera docs/referencia/modelos-3d.md: o que existe em public/models e public/models-light, o que o registro
// conhece, o que o jogo carrega e o que de fato usa. Uso: npx vite-node scripts/registro/documento-dos-modelos.ts
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MODELOS } from '#configuracao/cena/modelos';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { MODELOS_DO_CHAO } from '#configuracao/lodo/escovoes';
import {
  pegarModelosDaArea,
  pegarModelosDaFerramenta,
  pegarModelosDaPraca,
  pegarModelosDoAlvo,
  pegarModelosDoAlvoDetalhado,
  pegarModelosDoRaro,
} from '#desenho/lixo/pecas/modelos-dos-lixos';

const RAIZ = 'public';
const DIRS = ['models', 'models-light'] as const;

/** Os arquivos de uma pasta, como `pasta/nome`. */
function arquivos(direcao: string): Map<string, number> {
  const paraFora = new Map<string, number>();
  for (const pasta of readdirSync(join(RAIZ, direcao))) {
    for (const arquivo of readdirSync(join(RAIZ, direcao, pasta))) {
      if (arquivo.endsWith('.glb'))
        paraFora.set(
          `${pasta}/${arquivo.slice(0, -4)}`,
          statSync(join(RAIZ, direcao, pasta, arquivo)).size,
        );
    }
  }
  return paraFora;
}

const normal = arquivos(DIRS[0]);
const luz = arquivos(DIRS[1]);
const registro = new Map(
  MODELOS.map((entrada) => [entrada.caminho.replace(/\.glb$/, ''), entrada]),
);

const normalCarregado = new Set<string>([
  ...pegarModelosDaArea(MATERIAIS.length),
  ...pegarModelosDaFerramenta(),
  ...pegarModelosDoRaro(),
  ...pegarModelosDoAlvo(),
  ...Object.values(MODELOS_DO_CHAO).map((entrada) => entrada.model),
  'scoreboard',
  'fountain',
]);
const luzCarregada = new Set<string>([...pegarModelosDoAlvoDetalhado(), ...pegarModelosDaPraca()]);
const praca = new Set<string>(pegarModelosDaPraca());
const detalhado = new Set<string>(pegarModelosDoAlvoDetalhado());
/** Alvos desenhados na versão do nível (sujeira, ralo): a normal é usada. */
const alvos = new Set<string>(pegarModelosDoAlvo());

// Busca de texto: o nome entre aspas em src/ fora do registro e dos mapas gerados.
const sources: string[] = [];
function andar(direcao: string): void {
  for (const entrada of readdirSync(direcao, { withFileTypes: true })) {
    const caminho = join(direcao, entrada.name);
    if (entrada.isDirectory()) andar(caminho);
    else if (/\.(ts|json)$/.test(entrada.name) && !caminho.endsWith('config/models.ts'))
      sources.push(readFileSync(caminho, 'utf8'));
  }
}
andar('src');
const haystack = sources.join('\n');
const mentioned = (nome: string): boolean =>
  haystack.includes(`'${nome}'`) || haystack.includes(`"${nome}"`);

interface Linha {
  caminho: string;
  nome: string;
  grupo: string;
  temNormal: boolean;
  temLuz: boolean;
  registered: boolean;
  nCarregado: boolean;
  lCarregado: boolean;
  texto: boolean;
  role: string;
  verdict: string;
}

function papelDe(nome: string): string {
  if (praca.has(nome)) return 'mapa da praça: desenhado com a versão leve';
  if (detalhado.has(nome)) return 'alvo: leve de longe, normal de perto';
  if (normalCarregado.has(nome)) return 'só a versão do nível (normal)';
  return '—';
}

const todos = new Set([...normal.keys(), ...luz.keys(), ...registro.keys()]);
const linhas: Linha[] = [...todos].sort().map((caminho) => {
  const entrada = registro.get(caminho);
  const nome = entrada?.nome ?? caminho.split('/')[1] ?? caminho;
  const linha: Linha = {
    caminho,
    nome,
    grupo: entrada?.grupo ?? '?',
    temNormal: normal.has(caminho),
    temLuz: luz.has(caminho),
    registered: entrada !== undefined,
    nCarregado: normalCarregado.has(nome),
    lCarregado: luzCarregada.has(nome),
    texto: mentioned(nome),
    role: papelDe(nome),
    verdict: '',
  };
  const problems: string[] = [];
  if (!linha.temNormal || !linha.temLuz) problems.push('falta uma das versões');
  if (!linha.registered) problems.push('arquivo sem registro');
  if (linha.nCarregado && praca.has(nome) && !detalhado.has(nome))
    problems.push('normal carregada sem ser desenhada');
  if (!linha.nCarregado && !linha.lCarregado)
    problems.push(linha.texto ? 'citado no código, mas nada o carrega' : 'sem uso');
  linha.verdict = problems.length ? problems.join('; ') : 'ok';
  return linha;
});

const yes = (valor: boolean): string => (valor ? 'sim' : '**não**');
const kb = (bytes: number | undefined): string =>
  bytes === undefined ? '—' : `${Math.round(bytes / 1024)}`;
const contar = (predicate: (linha: Linha) => boolean): number => linhas.filter(predicate).length;

const paraFora: string[] = [];
paraFora.push('# Modelos 3D: pastas, registro, carga e uso', '');
paraFora.push(
  `Gerado por \`scripts/registro/documento-dos-modelos.ts\` em ${new Date().toISOString().slice(0, 10)}. Para refazer: \`npx vite-node scripts/registro/documento-dos-modelos.ts\`.`,
  '',
);
paraFora.push('## Como o jogo usa as duas pastas', '');
paraFora.push(
  '- `public/models/` é o original (alvos vistos de perto, ferramentas, raros, estações). `public/models-light/` é o leve, com os mesmos nomes, partes e encaixes.',
  "- `config/quality.ts` aponta `modelsDir: 'models'` nos três níveis (Leve, Normal, Alta): a pasta do nível é sempre a normal. A leve é carregada à parte (`ModelStore.loadLight`, em `render/model-loader.ts`).",
  '- Carga na abertura (`app/main.ts`): a pasta normal recebe as camadas, ferramentas, raros, alvos e ferramentas de chão; a leve recebe os alvos com detalhe e o mapa da praça. O mapa só existe na versão leve: a normal dele não é carregada.',
  '- O mapa (`render/layout-view.ts`) desenha **sempre a leve**. Solto, monte e objeto grande (`render/target-pools.ts`) usam a leve de longe e a normal dentro de `normalDrawMeters` (5, 9 ou 25 m por nível). Sujeira e ralo ficam na normal.',
  '',
);
paraFora.push('## Resumo', '');
paraFora.push(`| O quê | Quantidade |`, `|---|---|`);
paraFora.push(`| Arquivos em \`public/models/\` | ${normal.size} |`);
paraFora.push(`| Arquivos em \`public/models-light/\` | ${luz.size} |`);
paraFora.push(`| Modelos no registro (\`config/models.ts\`) | ${registro.size} |`);
paraFora.push(`| Com as duas versões | ${contar((r) => r.temNormal && r.temLuz)} |`);
paraFora.push(`| Carregados no jogo (normal) | ${contar((r) => r.nCarregado)} |`);
paraFora.push(`| Carregados no jogo (leve) | ${contar((r) => r.lCarregado)} |`);
paraFora.push(
  `| Cadastrados e guardados, sem carga (reserva) | ${contar((r) => !r.nCarregado && !r.lCarregado)} |`,
);
paraFora.push(
  `| Com algum achado abaixo | ${contar((r) => r.verdict !== 'ok' && !r.verdict.startsWith('sem uso'))} |`,
  '',
);

const pastas = [...new Set(linhas.map((r) => r.caminho.split('/')[0]))];
paraFora.push('## Tabela completa', '');
paraFora.push(
  'Colunas: **N** e **L** = existe o arquivo normal / leve. **Reg.** = está em `config/models.ts`. **Carga N / L** = o jogo carrega a versão. **Código** = o nome aparece entre aspas em `src/`. **Papel** = como o desenho usa. **Achado** = o que revisar.',
  '',
);
for (const pasta of pastas) {
  const lista = linhas.filter((r) => r.caminho.startsWith(`${pasta}/`));
  paraFora.push(`### \`${pasta}/\` (${lista.length})`, '');
  paraFora.push(
    '| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |',
    '|---|---|---|---|---|---|---|---|---|---|',
  );
  for (const r of lista) {
    paraFora.push(
      `| \`${r.nome}\` | ${r.grupo} | ${kb(normal.get(r.caminho))} | ${kb(luz.get(r.caminho))} | ${yes(r.registered)} | ${yes(r.nCarregado)} | ${yes(r.lCarregado)} | ${yes(r.texto)} | ${r.role} | ${r.verdict} |`,
    );
  }
  paraFora.push('');
}

const reserva = linhas.filter((r) => !r.nCarregado && !r.lCarregado);
paraFora.push('## Revisão', '');
paraFora.push('### 1. Pasta × registro × código', '');
const arquivosOrfaos = linhas.filter((r) => !r.registered);
const faltando = linhas.filter((r) => !r.temNormal || !r.temLuz);
paraFora.push(
  `- Arquivos sem registro: ${arquivosOrfaos.length ? arquivosOrfaos.map((r) => `\`${r.caminho}\``).join(', ') : 'nenhum'}.`,
);
paraFora.push(
  `- Registrados sem arquivo, ou sem uma das versões: ${faltando.length ? faltando.map((r) => `\`${r.caminho}\``).join(', ') : 'nenhum'}.`,
);
paraFora.push(
  `- As duas pastas têm ${normal.size === luz.size ? 'a mesma quantidade' : 'quantidades diferentes'} de arquivos (${normal.size} e ${luz.size}).`,
  '',
);
paraFora.push('### 2. Carga × desenho', '');
const mapaSo = linhas.filter(
  (r) => praca.has(r.nome) && !detalhado.has(r.nome) && !alvos.has(r.nome),
);
paraFora.push(
  `- **Mapa só na versão leve:** ${mapaSo.length} modelos (kit e enfeites). \`render/layout-view.ts\` desenha só a leve, e desde a M20 a normal deles não é mais carregada (antes era baixada e lida sem nunca entrar na cena).`,
);
paraFora.push(
  '- O modelo `final-plug` e os raros são desenhados só na versão normal (a leve existe, mas não é carregada).',
  '',
);
paraFora.push('### 3. Reserva (cadastrados, guardados, sem carga)', '');
paraFora.push(`São ${reserva.length}. Nenhum foi apagado, por decisão do dono:`, '');
for (const pasta of pastas) {
  const lista = reserva.filter((r) => r.caminho.startsWith(`${pasta}/`));
  if (lista.length)
    paraFora.push(`- \`${pasta}/\`: ${lista.map((r) => `\`${r.nome}\``).join(', ')}`);
}
paraFora.push('');
paraFora.push('### 4. Modelos do lote 8', '');
const lote8 = linhas.filter((r) => r.grupo === 'lote8');
paraFora.push(
  `Chegaram ${lote8.length} (ferramentas, lixos e montes). Estão cadastrados e nas duas pastas, mas **nenhum entra no sorteio da praça nem é carregado**: lixos e montes novos dependem do tópico 157, e o machado, a marreta e as versões 2 e 3 das ferramentas dos tópicos 153 e 155.`,
  '',
);
writeFileSync('docs/referencia/modelos-3d.md', `${paraFora.join('\n')}\n`);
console.log(`ok: ${linhas.length} modelos`);
