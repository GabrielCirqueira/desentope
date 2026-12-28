// O que barra quem anda e não muda a sujeira: fachada, barraca montada e portão fechado. Fica fora
// de RASTROS porque aquela lista também decide onde há lama, e a grade salva depende dela.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { Rastro } from '#configuracao/regioes/espaco-ocupado';

/** Do plano da fachada para trás, o quanto a parede ocupa: ninguém contorna por dentro. */
const FUNDO_EM_METROS = 2;

/** Uma peça de 4 m do térreo. Porta de loja não é passagem. */
const fachada = (frenteEmMetros: number): Rastro => ({
  tipo: 'box',
  meioX: 2,
  meioZ: (FUNDO_EM_METROS + frenteEmMetros) / 2,
  x: 0,
  z: (frenteEmMetros - FUNDO_EM_METROS) / 2,
});

const LOJA = fachada(0.15);

export const PAREDES: Partial<Record<NomeDoModelo, Rastro>> = {
  // Os 65 cm são os vasos ao lado da porta; o batente fica no plano da parede.
  'building-door': fachada(0.65),
  // No Parque a fachada é cega, com a sebe e o muro baixo na frente.
  'building-a-blank': fachada(1.1),
  'building-shop-blue': LOJA,
  'building-shop-green': LOJA,
  'building-shop-red': LOJA,
};

export const BARRACA: Rastro = { tipo: 'box', meioX: 1.23, meioZ: 0.65, x: 0, z: 0 };

/** O que passa a barrar depois de montado num lugar vazio. */
export const PAREDES_MONTADAS: Partial<Record<NomeDoModelo, Rastro>> = {
  'stall-fruit': BARRACA,
  'stall-fish': BARRACA,
  'stall-pastel': BARRACA,
};

/** A grade do portão, enquanto fechada. */
export const GRADE_FECHADA: Rastro = { tipo: 'box', meioX: 1.94, meioZ: 0.05, x: 0, z: 0 };

/** Ao abrir uma partida com a pessoa dentro de parede: até onde procurar um ponto livre. */
export const PROCURA_DE_PONTO_LIVRE = {
  passoEmMetros: 0.2,
  raioEmMetros: 8,
  direcoes: 24,
} as const;
