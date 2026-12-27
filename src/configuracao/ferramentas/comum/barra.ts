// A barra de ferramentas: espaços, teclas e ícones.
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';

/** Os espaços da barra, na ordem: a tecla de cada um e o ícone da versão básica. */
export const LUGARES_DA_BARRA_DE_FERRAMENTAS: readonly {
  ferramenta: IdDaFerramentaDeGari;
  chave: string;
  icone: string | null;
}[] = [
  { ferramenta: 'scrubber', chave: '1', icone: 'hand-brush' },
  { ferramenta: 'rake', chave: '2', icone: 'rake' },
  { ferramenta: 'grabber', chave: '3', icone: 'grabber' },
  { ferramenta: 'shovel', chave: '4', icone: 'shovel' },
  { ferramenta: 'hook', chave: '5', icone: 'hook' },
  { ferramenta: 'hose', chave: '6', icone: 'hose' },
  { ferramenta: 'axe', chave: '7', icone: 'axe' },
  { ferramenta: 'sledgehammer', chave: '8', icone: 'sledgehammer' },
];

export const BARRA_DE_FERRAMENTAS = {
  chaveDasMaos: 'X',
  iconeDasMaos: 'hand',
  pastaDoIcone: 'icons/3d/tools',
  nomeEmSegundos: 1.2,
  tremorEmSegundos: 0.6,
} as const;

/** O destaque da ferramenta que rende mais no alvo da mira. */
export const SUGESTAO = {
  /** A outra precisa render este tanto a mais para valer a troca. */
  vantagemMinima: 1.25,
  firmeEmSegundos: 3,
} as const;
