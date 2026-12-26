// Que arquivo de modelo cada nível de imagem desenha, calculado do próprio código do jogo.
import { modelosDaLuz, modelosPrincipais } from '#aplicacao/abertura/modelos-usados';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { MODELOS_DO_CHAO } from '#configuracao/lodo/escovoes';
import type { NivelDaQualidade } from '#configuracao/qualidade/niveis';
import { AJUSTES_DA_QUALIDADE } from '#configuracao/qualidade/niveis';
import { type DirecaoDosModelos, pastaDoModelo } from '#configuracao/qualidade/pastas-dos-modelos';
import { BASE_DA_PRACA, type ItemDoMapa } from '#configuracao/regioes/mapa';
import { IDS_DA_REGIAO } from '#configuracao/regioes/regioes';
import {
  pegarModelosDaFerramenta,
  pegarModelosDoAlvoDetalhado,
  pegarModelosDoRaro,
} from '#desenho/lixo/pecas/modelos-dos-lixos';
import {
  itensDaFachadaDaLoja,
  pegarModelosDaReabertura,
} from '#desenho/reabertura/itens-da-reabertura';
import { ehSemGrupo } from '#desenho/regioes/blocos-do-mapa';
import { itensEscondidosDoPortal } from '#desenho/regioes/portoes';
import { pegarModelosDaRegiao } from '#desenho/regioes/regiao';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/**
 * Como o jogo escolhe a versão:
 * - `lixo`: troca pela distância do alvo;
 * - `bloco`: cenário junto em blocos, que troca pela distância do bloco (no Leve, sempre a de longe);
 * - `avulso`: peça solta do cenário e gente (no Leve, a de longe; nos outros, a de perto);
 * - `perto`: sempre a de perto.
 */
export type RegraDoModelo = 'lixo' | 'bloco' | 'avulso' | 'perto';

export interface GrupoDeModelos {
  titulo: string;
  regra: RegraDoModelo;
  nomes: readonly NomeDoModelo[];
}

/** No Leve estes aparecem nas duas versões: a de perto num lugar da praça e a de longe em outro. */
export const VERSOES_JUNTAS_DO_LEVE: readonly NomeDoModelo[] = ['drain-small', 'fountain'];

const deFora = IDS_DA_REGIAO.filter((id) => id !== 'plaza');
const cenario = new Set([...modelosDaLuz(), ...deFora.flatMap(pegarModelosDaRegiao)]);
export const USADOS: ReadonlySet<NomeDoModelo> = new Set([...modelosPrincipais(), ...cenario]);

/** As peças do mapa que vão juntas em blocos: fora as lojas, os portões e o que se mexe. */
function modelosDosBlocos(): Set<NomeDoModelo> {
  const fora = new Set<ItemDoMapa>([...itensDaFachadaDaLoja(), ...itensEscondidosDoPortal()]);
  const itens = [
    ...BASE_DA_PRACA.items.filter((item) => !fora.has(item)),
    ...deFora.flatMap((id) => dadosDaRegiao(id).mapa.items),
  ];
  return new Set(itens.map((item) => item.model).filter((modelo) => !ehSemGrupo(modelo)));
}

/** Modelos dos blocos que também aparecem sozinhos: conserto pronto, carro e árvore que se mexem, portão. */
export function tambemAvulsos(): Set<NomeDoModelo> {
  const sozinhos = new Set<NomeDoModelo>([
    ...pegarModelosDaReabertura(),
    ...deFora.flatMap((id) => dadosDaRegiao(id).consertos.map((conserto) => conserto.inteiro)),
  ]);
  return new Set([...modelosDosBlocos()].filter((nome) => sozinhos.has(nome)));
}

/** Cada modelo em uso cai em um grupo só, o primeiro que o reconhece. */
export function gruposDosModelos(caminhoDe: (nome: NomeDoModelo) => string): GrupoDeModelos[] {
  const lixo = new Set(pegarModelosDoAlvoDetalhado());
  const blocos = modelosDosBlocos();
  const chao = Object.values(MODELOS_DO_CHAO).map((entrada) => entrada.model);
  const ferramentas = new Set<NomeDoModelo>([...pegarModelosDaFerramenta(), ...chao]);
  const raros = new Set(pegarModelosDoRaro());
  const da = (pasta: string) => (nome: NomeDoModelo) => caminhoDe(nome).startsWith(`${pasta}/`);
  const regras: [string, RegraDoModelo, (nome: NomeDoModelo) => boolean][] = [
    ['Lixo solto', 'lixo', (nome) => lixo.has(nome) && da('trash')(nome)],
    ['Montes', 'lixo', (nome) => lixo.has(nome) && da('piles')(nome)],
    ['Objetos grandes', 'lixo', (nome) => lixo.has(nome)],
    ['Ferramentas', 'perto', (nome) => ferramentas.has(nome)],
    ['Gente e bichos', 'avulso', da('people')],
    ['Cenário em blocos', 'bloco', (nome) => blocos.has(nome)],
    ['Peças avulsas do cenário', 'avulso', (nome) => cenario.has(nome)],
    ['Raros', 'perto', (nome) => raros.has(nome) && da('rares')(nome)],
    ['Sujeira do chão e outras peças', 'perto', () => true],
  ];
  const faltam = new Set(USADOS);
  return regras.map(([titulo, regra, serve]) => {
    const nomes = [...faltam].filter(serve).sort();
    for (const nome of nomes) faltam.delete(nome);
    return { titulo, regra, nomes };
  });
}

/** As pastas que o nível desenha para este modelo: a de perto primeiro. */
export function pastasDoNivel(
  nivel: NivelDaQualidade,
  regra: RegraDoModelo,
  caminho: string,
): DirecaoDosModelos[] {
  const ajuste = AJUSTES_DA_QUALIDADE[nivel];
  const perto = pastaDoModelo(ajuste.direcaoDosModelos, caminho);
  const longe = pastaDoModelo(ajuste.direcaoDeLonge, caminho);
  const temPertoDoCenario = ajuste.cenarioDePertoEmMetros > 0;
  if (regra === 'perto') return [perto];
  if (regra === 'avulso') return [temPertoDoCenario ? perto : longe];
  if (regra === 'bloco' && !temPertoDoCenario) return [longe];
  return perto === longe ? [perto] : [perto, longe];
}
