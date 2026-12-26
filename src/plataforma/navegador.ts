// O jogo no navegador: guardar, tela cheia e sair.
import type { Plataforma } from '#plataforma/plataforma';

const PREFIXO = 'bueiro.';

/** `prefix`: outra gaveta, para uma partida de desenvolvimento não tocar na da pessoa. */
export function criarPlataformaDoWeb(prefixo = PREFIXO): Plataforma {
  // O programa de PC é o Electron: fechar a janela encerra o jogo.
  const computador = navigator.userAgent.includes('Electron');
  return {
    sair: computador ? () => window.close() : null,
    async ler(chave) {
      return localStorage.getItem(prefixo + chave);
    },
    async escrever(chave, valor) {
      localStorage.setItem(prefixo + chave, valor);
    },
    async liberarConquista() {},
    async tirar(chave) {
      localStorage.removeItem(prefixo + chave);
    },
  };
}
