// Diminui e aumenta a resolução para manter a fluidez.
import type { WebGLRenderer } from 'three';
import { type AjusteDaQualidade, QUALIDADE } from '#configuracao/qualidade/niveis';
import { caberDesenhista } from '#desenho/cena/desenhista';

/** Decide a escala da resolução pelos tempos de quadro. */
export function criarControleDaEscala(escalaMinima: number, escalaMaxima: number) {
  const { ajustavel } = QUALIDADE;
  let escala = escalaMaxima;
  let decorrido = 0;
  let quadros = 0;
  let janelasRapidas = 0;
  let necessario: number = ajustavel.janelasRapidasParaSubida;
  let agoraErguido = false;

  const baixo = () => {
    // Subiu e engasgou: espera o dobro antes de tentar de novo, para não ficar indo e voltando.
    if (agoraErguido) necessario *= 2;
    escala = Math.max(escalaMinima, escala * ajustavel.passoParaBaixo);
  };

  const julgar = (media: number): void => {
    const lento = media > ajustavel.quadroLentoEmSegundos;
    janelasRapidas = media < ajustavel.quadroRapidoEmSegundos ? janelasRapidas + 1 : 0;
    if (lento) baixo();
    agoraErguido = false;
    if (lento || janelasRapidas < necessario || escala === escalaMaxima) return;
    escala = Math.min(escalaMaxima, escala * ajustavel.passoParaCima);
    janelasRapidas = 0;
    agoraErguido = true;
  };

  return {
    /** Devolve a nova escala quando ela muda, ou null. */
    acrescentar(quadroEmSegundos: number): number | null {
      if (quadroEmSegundos <= 0 || quadroEmSegundos > ajustavel.quadroDoDescarteEmSegundos)
        return null;
      decorrido += quadroEmSegundos;
      quadros += 1;
      if (decorrido < ajustavel.janelaEmSegundos) return null;
      const antes = escala;
      julgar(decorrido / quadros);
      decorrido = 0;
      quadros = 0;
      return escala === antes ? null : escala;
    },
    atual: () => escala,
  };
}

export function criarResolucaoAjustavel(
  desenhista: WebGLRenderer,
  pai: HTMLElement,
  ajuste: AjusteDaQualidade,
) {
  const controle = criarControleDaEscala(ajuste.escalaMinima, ajuste.escalaMaxima);
  const aplicar = () => caberDesenhista(desenhista, pai, ajuste, controle.atual());
  // Registrado depois do da cena: ao redimensionar, a redução continua valendo.
  const vigia = new ResizeObserver(aplicar);
  vigia.observe(pai);
  return {
    acrescentar(quadroEmSegundos: number): void {
      if (controle.acrescentar(quadroEmSegundos) !== null) aplicar();
    },
    dispose: () => vigia.disconnect(),
  };
}
