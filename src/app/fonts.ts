// As letras do jogo vêm no pacote. A primeira tela só aparece depois delas, para não trocar de letra.
const FONTS = [
  '600 1em "Barlow Condensed"',
  '700 1em "Barlow Condensed"',
  '800 1em "Barlow Condensed"',
  '900 1em "Barlow Condensed"',
  '500 1em "Barlow"',
  '600 1em "Barlow"',
  '700 1em "Barlow"',
];

/** Sem elas, o jogo segue com a letra do sistema. */
export async function loadFonts(): Promise<void> {
  try {
    await Promise.all(FONTS.map((font) => document.fonts.load(font)));
  } catch (error) {
    console.warn('Não carregou as letras do jogo', error);
  }
}
