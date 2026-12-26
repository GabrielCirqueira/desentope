// O trecho de docs/funcionalidades/graficos.md que diz que arquivo cada nível desenha.

import type { NivelDaQualidade } from '#configuracao/qualidade/niveis';
import { AJUSTES_DA_QUALIDADE, NIVEIS_DA_QUALIDADE } from '#configuracao/qualidade/niveis';
import type { DirecaoDosModelos } from '#configuracao/qualidade/pastas-dos-modelos';
import { linhaDe } from './linha-do-modelo.ts';
import {
  type GrupoDeModelos,
  gruposDosModelos,
  pastasDoNivel,
  type RegraDoModelo,
  tambemAvulsos,
} from './uso-dos-modelos.ts';

const NOME_DO_NIVEL: Record<NivelDaQualidade, string> = {
  light: 'Leve',
  normal: 'Normal',
  ultra: 'Ultra',
};
/** As colunas da lista: o nível, a pasta e se é a versão de longe. */
const COLUNAS: readonly [NivelDaQualidade, DirecaoDosModelos][] = [
  ['light', 'models-light'],
  ['normal', 'models-detail'],
  ['normal', 'models-detail-far'],
  ['ultra', 'models-ultra'],
  ['ultra', 'models-ultra-far'],
];

const metros = (valor: number): string => `${valor.toLocaleString('pt-BR')} m`;
const numero = (valor: number): string => Math.round(valor).toLocaleString('pt-BR');

/** O que o nível desenha, em palavras: `models-detail` até 12 m, depois `models-detail-far`. */
function dizerPastas(
  nivel: NivelDaQualidade,
  regra: RegraDoModelo,
  pastas: readonly DirecaoDosModelos[],
): string {
  const [perto, longe] = pastas;
  if (!longe) return `\`${perto}\``;
  const ajuste = AJUSTES_DA_QUALIDADE[nivel];
  const ate = regra === 'lixo' ? ajuste.desenhoDoNormalEmMetros : ajuste.cenarioDePertoEmMetros;
  const predios = ajuste.prediosDePertoEmMetros;
  const excecao = regra === 'bloco' && predios !== ate ? ` (prédios, ${metros(predios)})` : '';
  return `\`${perto}\` até ${metros(ate)}${excecao}, depois \`${longe}\``;
}

/** A regra do grupo, tirada do primeiro modelo que tem a versão de longe. */
function regraDoGrupo({ regra, nomes }: GrupoDeModelos): string[] {
  const caminhos = nomes.map((nome) => `${linhaDe(nome).caminho}.glb`);
  return NIVEIS_DA_QUALIDADE.map((nivel) => {
    const opcoes = caminhos.map((caminho) => pastasDoNivel(nivel, regra, caminho));
    const comum = opcoes.find((pastas) => pastas.length > 1) ?? opcoes[0] ?? [];
    return dizerPastas(nivel, regra, comum);
  });
}

function tabelaDoGrupo(grupo: GrupoDeModelos, avulsos: ReadonlySet<string>): string[] {
  const linhas = grupo.nomes.map((nome) => {
    const { caminho, arquivos } = linhaDe(nome);
    const valores = COLUNAS.map(([nivel, pasta]) =>
      pastasDoNivel(nivel, grupo.regra, `${caminho}.glb`).includes(pasta)
        ? numero(arquivos.get(pasta)?.triangulos ?? 0)
        : '—',
    );
    return `| \`${caminho}\`${avulsos.has(nome) ? ' ¹' : ''} | ${valores.join(' | ')} |`;
  });
  const titulos = COLUNAS.map(([nivel, pasta]) => `${NOME_DO_NIVEL[nivel]}: \`${pasta}\``);
  return [
    `| Modelo | ${titulos.join(' | ')} |`,
    `|---|${COLUNAS.map(() => '---|').join('')}`,
    ...linhas,
  ];
}

export function escreverModelosPorNivel(): string[] {
  const avulsos = tambemAvulsos();
  const grupos = gruposDosModelos((nome) => linhaDe(nome).caminho);
  const total = grupos.reduce((soma, { nomes }) => soma + nomes.length, 0);
  return [
    `O jogo usa **${total} modelos**. A primeira tabela diz de que pasta de \`public/\` cada nível tira cada tipo; as seguintes listam modelo por modelo.`,
    '',
    `| Tipo | ${NIVEIS_DA_QUALIDADE.map((nivel) => NOME_DO_NIVEL[nivel]).join(' | ')} |`,
    `|---|${NIVEIS_DA_QUALIDADE.map(() => '---|').join('')}`,
    ...grupos.map(
      (grupo) => `| ${grupo.titulo} (${grupo.nomes.length}) | ${regraDoGrupo(grupo).join(' | ')} |`,
    ),
    '',
    'Nas tabelas abaixo, o número é quantos triângulos o modelo tem naquela pasta, e **—** quer dizer que aquele nível não desenha esse arquivo.',
    '',
    '- ¹ Também aparece sozinho (conserto pronto, carro ou árvore que se mexe, portão). Aí não troca pela distância: usa sempre a versão de perto.',
    '- Peça de lixo que voa, objeto grande sendo puxado e lixo na ferramenta usam sempre a versão de perto.',
    '',
    ...grupos.flatMap((grupo) => [`### ${grupo.titulo}`, '', ...tabelaDoGrupo(grupo, avulsos), '']),
  ];
}
