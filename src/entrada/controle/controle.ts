// Lê o controle de videogame.
import type { EstadoDaEntrada } from '#entrada/intencao';

/** Os números do controle: vêm de `config/gamepad.ts`, entregues por quem liga a entrada. */
export interface MapaDoControle {
  zonaMorta: number;
  pontosDoOlharPorSegundo: number;
  limiarDoGatilho: number;
  quadroMaximoEmSegundos: number;
  botoes: Readonly<
    Record<
      | 'jump'
      | 'crouch'
      | 'interact'
      | 'pull'
      | 'pause'
      | 'run'
      | 'previous'
      | 'next'
      | 'confirm'
      | 'previousTool'
      | 'nextTool'
      | 'map',
      number
    >
  >;
  menu: Readonly<
    Record<'confirm' | 'back' | 'up' | 'down' | 'left' | 'right' | 'prevTab' | 'nextTab', number>
  >;
  eixos: Readonly<Record<'moveX' | 'moveY' | 'lookX' | 'lookY', number>>;
}

export interface LeitorDoControle {
  /** Soma ao que o teclado já escreveu em `out`. Sem controle ligado, não muda nada. */
  ler(paraFora: EstadoDaEntrada): void;
}

function primeiroControle(): Gamepad | null {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
  for (const controle of navigator.getGamepads()) if (controle?.connected) return controle;
  return null;
}

/** O botão passou de solto para apertado desde a última leitura. */
function criarBordas() {
  const era = new Map<number, boolean>();
  return (controle: Gamepad, indice: number): boolean => {
    const agora = controle.buttons[indice]?.pressed === true;
    const antes = era.get(indice) ?? false;
    era.set(indice, agora);
    return agora && !antes;
  };
}

const limitar = (valor: number): number => Math.max(-1, Math.min(1, valor));

/** Lê o controle de videogame: analógicos andam e olham, botões viram as mesmas ações do teclado. */
export function criarControle(mapa: MapaDoControle): LeitorDoControle {
  const apertadoAgora = criarBordas();
  let ultimoEmSegundos = 0;
  const morto = (valor: number): number =>
    Math.abs(valor) < mapa.zonaMorta
      ? 0
      : Math.sign(valor) * ((Math.abs(valor) - mapa.zonaMorta) / (1 - mapa.zonaMorta));
  const segurado = (controle: Gamepad, indice: number): boolean =>
    (controle.buttons[indice]?.value ?? 0) > mapa.limiarDoGatilho ||
    controle.buttons[indice]?.pressed === true;
  const paraBaixo = (controle: Gamepad, indice: number): boolean =>
    controle.buttons[indice]?.pressed === true;

  return {
    ler(paraFora) {
      const controle = primeiroControle();
      if (!controle) return;
      const agora = performance.now() / 1000;
      const dt = Math.min(
        mapa.quadroMaximoEmSegundos,
        ultimoEmSegundos === 0 ? 0 : agora - ultimoEmSegundos,
      );
      ultimoEmSegundos = agora;
      const { eixos, botoes } = mapa;
      paraFora.mover.x = limitar(paraFora.mover.x + morto(controle.axes[eixos.moveX] ?? 0));
      paraFora.mover.y = limitar(paraFora.mover.y - morto(controle.axes[eixos.moveY] ?? 0));
      paraFora.olhar.x +=
        morto(controle.axes[eixos.lookX] ?? 0) * mapa.pontosDoOlharPorSegundo * dt;
      paraFora.olhar.y +=
        morto(controle.axes[eixos.lookY] ?? 0) * mapa.pontosDoOlharPorSegundo * dt;
      paraFora.pull ||= segurado(controle, botoes.pull);
      paraFora.run ||= paraBaixo(controle, botoes.run);
      paraFora.agachamento ||= paraBaixo(controle, botoes.crouch);
      paraFora.pulo ||= apertadoAgora(controle, botoes.jump);
      paraFora.interagirSegurado ||= paraBaixo(controle, botoes.interact);
      paraFora.interagir ||= apertadoAgora(controle, botoes.interact);
      paraFora.pausa ||= apertadoAgora(controle, botoes.pause);
      paraFora.escolher +=
        Number(apertadoAgora(controle, botoes.next)) -
        Number(apertadoAgora(controle, botoes.previous));
      paraFora.ferramenta +=
        Number(apertadoAgora(controle, botoes.nextTool)) -
        Number(apertadoAgora(controle, botoes.previousTool));
      paraFora.map ||= apertadoAgora(controle, botoes.map);
      paraFora.confirmar ||= apertadoAgora(controle, botoes.confirm);
    },
  };
}
