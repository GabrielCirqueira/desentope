// Liga as opções salvas ao jogo: trocar de ferramenta sozinho, tela cheia e guardar mudanças.
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { escreverOpcoes } from '#aplicacao/partida/armazenamento';
import type { GuardadorDeOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import type { Plataforma } from '#plataforma/plataforma';
import { podeBeLavado, tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { melhorFerramenta } from '#regras/ferramentas/comum/sugestao';

export function definirTelaCheia(em: boolean): void {
  const mudanca = em ? document.documentElement.requestFullscreen() : document.exitFullscreen();
  Promise.resolve(mudanca).catch((erro: unknown) => console.warn(erro));
}

/** Com a opção ligada, mirar num alvo que pede outra ferramenta (já comprada) a põe na mão. */
export function criarFerramentaAutomatica(jogo: Jogo, guardador: GuardadorDeOpcoes): () => void {
  return () => {
    if (!guardador.get().autoTool) return;
    const { estado } = jogo;
    const alvo = estado.alvos[estado.alvoDaMira];
    if (
      !alvo ||
      estado.miraEmSegundos < MIRA.permanenciaEmSegundos ||
      tiraDaFerramenta(estado, estado.ferramentas.segurado, alvo)
    )
      return;
    // Lavando um monte, a mangueira fica na mão.
    if (estado.ferramentas.segurado === 'hose' && podeBeLavado(alvo)) return;
    const precisar = melhorFerramenta(estado, alvo);
    if (estado.ferramentas.niveis[precisar] === undefined) return;
    jogo.enviar({ type: 'escolherFerramenta', ferramenta: precisar });
  };
}

export function salvarOpcoesNaMudanca(
  guardador: GuardadorDeOpcoes,
  jogo: Jogo,
  plataforma: Plataforma,
): void {
  guardador.escutar((atual) => {
    jogo.definirAlternarLimpo(atual.toggleClean);
    jogo.definirCompanhiaDoCachorro(atual.dogCompanion);
    escreverOpcoes(plataforma, atual);
  });
}
