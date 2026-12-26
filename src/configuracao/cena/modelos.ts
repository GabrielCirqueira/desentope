// Cadastro de todos os modelos. O resto do código usa o nome, nunca o caminho.
// Cadastrar não é carregar: cada mapa carrega os que pede.

import { CENARIO } from '#configuracao/cena/pastas/cenario';
import { ENFEITES } from '#configuracao/cena/pastas/enfeites';
import { FERRAMENTAS } from '#configuracao/cena/pastas/ferramentas';
import { GENTE } from '#configuracao/cena/pastas/gente';
import { GRANDES } from '#configuracao/cena/pastas/grandes';
import { KIT } from '#configuracao/cena/pastas/kit';
import { LIXO } from '#configuracao/cena/pastas/lixo';
import { MONTES } from '#configuracao/cena/pastas/montes';
import { POSTOS } from '#configuracao/cena/pastas/postos';
import { BUEIRO, RALOS } from '#configuracao/cena/pastas/ralos';
import { RAROS } from '#configuracao/cena/pastas/raros';
import { SUJEIRA } from '#configuracao/cena/pastas/sujeira';

/** Pasta de `public/models/` e os nomes que ela tem. */
const PASTAS = {
  clog: BUEIRO,
  trash: LIXO,
  tools: FERRAMENTAS,
  scenery: CENARIO,
  stations: POSTOS,
  rares: RAROS,
  piles: MONTES,
  props: ENFEITES,
  kit: KIT,
  big: GRANDES,
  dirt: SUJEIRA,
  drains: RALOS,
  people: GENTE,
} as const;

export type PastaDosModelos = keyof typeof PASTAS;
export type NomeDoModelo = (typeof PASTAS)[PastaDosModelos][number];

export interface EntradaDoModelo {
  nome: NomeDoModelo;
  /** Sem a pasta base: quem carrega junta com a pasta do nível de qualidade. */
  caminho: string;
  pasta: PastaDosModelos;
}

const listarPasta = (pasta: PastaDosModelos): EntradaDoModelo[] =>
  PASTAS[pasta].map((nome) => ({ nome, caminho: `${pasta}/${nome}.glb`, pasta }));

export const MODELOS: readonly EntradaDoModelo[] = (
  Object.keys(PASTAS) as PastaDosModelos[]
).flatMap(listarPasta);
