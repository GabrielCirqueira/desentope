// A cortina que cobre a tela na troca de região.
import { CORTINA } from '#configuracao/regioes/cortina';
import { criarElemento } from '#interface/pecas/escrever-no-html';

export interface Cortina {
  /** Desce, avisa que está coberta, espera um instante e sobe. */
  tocar(titulo: string, aoCoberto: () => void | Promise<void>): void;
}

const esperar = (segundos: number): Promise<void> =>
  new Promise((resolver) => setTimeout(resolver, segundos * 1000));

export function criarCortina(pai: HTMLElement): Cortina {
  const cortina = criarElemento(pai, 'cortina');
  const placa = criarElemento(cortina, 'cortina-placa');
  cortina.style.setProperty('--cortina-desce', `${CORTINA.paraBaixoEmSegundos}s`);
  cortina.style.setProperty('--cortina-sobe', `${CORTINA.paraCimaEmSegundos}s`);
  let ocupado = false;
  return {
    tocar(titulo, aoCoberto) {
      if (ocupado) return;
      ocupado = true;
      placa.textContent = titulo;
      cortina.classList.add('desce');
      void (async () => {
        await esperar(CORTINA.paraBaixoEmSegundos);
        await aoCoberto();
        await esperar(CORTINA.seguradaEmSegundos);
        cortina.classList.remove('desce');
        await esperar(CORTINA.paraCimaEmSegundos);
        ocupado = false;
      })();
    },
  };
}
