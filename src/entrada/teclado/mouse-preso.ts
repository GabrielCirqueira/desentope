// Prende e solta o mouse da janela.
export interface TravaDoPonteiro {
  ehPreso(): boolean;
  pedido(): void;
  soltar(): void;
}

/** O navegador só prende o mouse depois de um clique. */
export function criarTravaDoPonteiro(
  elemento: HTMLElement,
  aoMudar: (preso: boolean) => void,
  aoRecusado: () => void,
): TravaDoPonteiro {
  const ehPreso = () => document.pointerLockElement === elemento;
  document.addEventListener('pointerlockchange', () => aoMudar(ehPreso()));
  document.addEventListener('pointerlockerror', aoRecusado);
  return {
    ehPreso,
    pedido() {
      // Recusa acontece se o clique for cedo demais depois de soltar; o próximo clique resolve.
      Promise.resolve(elemento.requestPointerLock()).catch((erro: unknown) => {
        console.warn(erro);
        aoRecusado();
      });
    },
    soltar() {
      if (ehPreso()) document.exitPointerLock();
    },
  };
}
