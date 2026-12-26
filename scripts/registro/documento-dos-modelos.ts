// Gera docs/referencia/modelos-3d.md (os modelos que existem e quais o jogo usa) e o trecho de
// docs/funcionalidades/graficos.md que diz que arquivo cada nível desenha.
// Uso: npx vite-node scripts/registro/documento-dos-modelos.ts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { COMO_O_JOGO_USA } from './como-o-jogo-usa-os-modelos.ts';
import { LINHAS, type Linha, linhaDe, PASTAS } from './linha-do-modelo.ts';
import { escreverModelosPorNivel } from './modelos-por-nivel.ts';
import { gruposDosModelos, USADOS } from './uso-dos-modelos.ts';

const COMANDO = 'npx vite-node scripts/registro/documento-dos-modelos.ts';
const REFERENCIA = 'docs/referencia/modelos-3d.md';
const GRAFICOS = 'docs/funcionalidades/graficos.md';
const INICIO = '<!-- modelos: início do trecho gerado -->';
const FIM = '<!-- modelos: fim do trecho gerado -->';

const papeis = new Map(
  gruposDosModelos((nome) => linhaDe(nome).caminho).flatMap(({ titulo, nomes }) =>
    nomes.map((nome) => [nome, titulo] as const),
  ),
);
const emUso = LINHAS.filter(({ nome }) => USADOS.has(nome));
const guardados = LINHAS.filter(({ nome }) => !USADOS.has(nome));
const pastaDe = ({ caminho }: Linha): string => caminho.split('/')[0] ?? '';
const tipos = [...new Set(LINHAS.map(pastaDe))];

/** Arquivos `.glb` que estão no disco e não estão no cadastro. */
function acharSemCadastro(): string[] {
  const cadastrados = new Set(LINHAS.map(({ caminho }) => `${caminho}.glb`));
  return PASTAS.flatMap((pasta) =>
    readdirSync(join('public', pasta), { recursive: true, encoding: 'utf8' })
      .filter((arquivo) => arquivo.endsWith('.glb') && !cadastrados.has(arquivo))
      .map((arquivo) => `\`${pasta}/${arquivo}\``),
  );
}

function resumo(): string[] {
  const quantos = (pasta: (typeof PASTAS)[number], linhas: readonly Linha[]): number =>
    linhas.filter(({ arquivos }) => arquivos.has(pasta)).length;
  const semCadastro = acharSemCadastro();
  return [
    '## Resumo',
    '',
    `São **${LINHAS.length} modelos** cadastrados em \`src/configuracao/cena/modelos.ts\`: **${emUso.length} em uso** e **${guardados.length} guardados**.`,
    '',
    '| Pasta de `public/` | Arquivos | Em uso | Guardados |',
    '|---|---|---|---|',
    ...PASTAS.map(
      (pasta) =>
        `| \`${pasta}/\` | ${quantos(pasta, LINHAS)} | ${pasta === 'models' ? 0 : quantos(pasta, emUso)} | ${quantos(pasta, pasta === 'models' ? LINHAS : guardados)} |`,
    ),
    '',
    `Arquivos sem cadastro: ${semCadastro.join(', ') || 'nenhum'}.`,
    '',
  ];
}

/** Quantas versões cada objeto tem, e a lista dos que não têm todas. */
function versoesDeCadaObjeto(): string[] {
  const com = (quantas: number): Linha[] =>
    LINHAS.filter(({ arquivos }) => arquivos.size === quantas);
  const listar = (linhas: readonly Linha[]): string[] =>
    tipos.flatMap((tipo) => {
      const nomes = linhas.filter((linha) => pastaDe(linha) === tipo);
      return nomes.length > 0
        ? [`- \`${tipo}/\` (${nomes.length}): ${nomes.map(({ nome }) => `\`${nome}\``).join(', ')}`]
        : [];
    });
  const todas = PASTAS.length;
  const incompletos = PASTAS.map((_, i) => todas - 1 - i).filter(
    (quantas) => com(quantas).length > 0,
  );
  return [
    '## Quantas versões cada objeto tem',
    '',
    `Um objeto tem no máximo ${todas} versões, uma por pasta. Nem todos têm todas.`,
    '',
    '| Versões | Objetos | Em uso | Guardados |',
    '|---|---|---|---|',
    ...[todas, ...incompletos].map((quantas) => {
      const usados = com(quantas).filter(({ nome }) => USADOS.has(nome)).length;
      return `| ${quantas} | ${com(quantas).length} | ${usados} | ${com(quantas).length - usados} |`;
    }),
    '',
    ...incompletos.flatMap((quantas) => {
      const faltam = PASTAS.filter((pasta) =>
        com(quantas).some((linha) => !linha.arquivos.has(pasta)),
      );
      return [
        `### Só ${quantas} versões (${com(quantas).length})`,
        '',
        `Falta: ${faltam.map((pasta) => `\`${pasta}\``).join(' e ')}.`,
        '',
        ...listar(com(quantas)),
        '',
      ];
    }),
  ];
}

function tabelaDaPasta(tipo: string): string[] {
  const linhas = LINHAS.filter((linha) => pastaDe(linha) === tipo);
  return [
    `### \`${tipo}/\` (${linhas.length})`,
    '',
    `| Modelo | Onde aparece | ${PASTAS.map((pasta) => `\`${pasta}\``).join(' | ')} |`,
    `|---|---|${PASTAS.map(() => '---|').join('')}`,
    ...linhas.map(({ nome, arquivos }) => {
      const tamanhos = PASTAS.map((pasta) => {
        const arquivo = arquivos.get(pasta);
        return arquivo ? `${Math.round(arquivo.bytes / 1024)}` : '—';
      });
      return `| \`${nome}\` | ${papeis.get(nome) ?? '**guardado**'} | ${tamanhos.join(' | ')} |`;
    }),
    '',
  ];
}

function listaDosGuardados(): string[] {
  return [
    '## Guardados',
    '',
    `Estes ${guardados.length} estão cadastrados e no disco, mas o jogo não os carrega. Não apague sem o dono pedir.`,
    '',
    ...tipos.flatMap((tipo) => {
      const nomes = guardados.filter((linha) => pastaDe(linha) === tipo);
      return nomes.length > 0
        ? [`- \`${tipo}/\`: ${nomes.map(({ nome }) => `\`${nome}\``).join(', ')}`]
        : [];
    }),
  ];
}

function escreverReferencia(): void {
  const saida = [
    '# Modelos 3D',
    'Os modelos que existem, em que pastas estão e quais o jogo usa.',
    '',
    `Gerado por script a partir do código; não edite à mão. Mudou um modelo ou onde ele aparece, rode \`${COMANDO}\`.`,
    '',
    ...COMO_O_JOGO_USA,
    ...resumo(),
    ...versoesDeCadaObjeto(),
    '## Todos os modelos',
    '',
    'Os números são o tamanho do arquivo em KB; **—** quer dizer que a pasta não tem esse modelo.',
    '',
    ...tipos.flatMap(tabelaDaPasta),
    ...listaDosGuardados(),
  ];
  writeFileSync(REFERENCIA, `${saida.join('\n')}\n`);
}

function atualizarGraficos(): void {
  const texto = readFileSync(GRAFICOS, 'utf8');
  const inicio = texto.indexOf(INICIO);
  const fim = texto.indexOf(FIM);
  if (inicio < 0 || fim < inicio) throw new Error(`${GRAFICOS}: faltam as marcas do trecho gerado`);
  const trecho = escreverModelosPorNivel().join('\n').trimEnd();
  writeFileSync(
    GRAFICOS,
    `${texto.slice(0, inicio + INICIO.length)}\n${trecho}\n${texto.slice(fim)}`,
  );
}

escreverReferencia();
atualizarGraficos();
console.log(`ok: ${emUso.length} modelos em uso, ${guardados.length} guardados`);
