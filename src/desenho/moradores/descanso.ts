// O que uma pessoa parada faz com os braços e a cabeça: cruza as mãos, põe no bolso, olha o celular.
import { DESCANSO, DESENHO_DOS_MORADORES as VIEW } from '#configuracao/moradores/moradores-na-tela';
import type { Corpo } from '#desenho/moradores/multidao';

/** Entra e sai do gesto devagar, dentro da vez dele. */
function pesoDoGesto(parte: number): number {
  const borda = Math.min(parte, 1 - parte) * DESCANSO.gestoEmSegundos;
  const peso = Math.min(1, borda / DESCANSO.entradaEmSegundos);
  return peso * peso * (3 - 2 * peso);
}

/** `relogio` já vem com o atraso de cada um, para ninguém fazer igual ao vizinho. */
export function descansar(corpo: Corpo, relogio: number): void {
  const vez = relogio / DESCANSO.gestoEmSegundos;
  const gesto = DESCANSO.gestos[Math.floor(vez) % DESCANSO.gestos.length];
  if (!gesto) return;
  const peso = pesoDoGesto(vez % 1);
  corpo.lDoBraco = gesto.esquerdo * peso;
  corpo.rDoBraco = gesto.direito * peso;
  corpo.lDaAbertura = gesto.lDaAbertura * peso;
  corpo.rDaAbertura = gesto.rDaAbertura * peso;
  corpo.queixo = gesto.queixo * peso;
}

/** Olha quem passa perto por um instante, depois volta a olhar em volta: ninguém encara. */
export function olhar(
  corpo: Corpo,
  jogador: { x: number; z: number },
  relogio: number,
  segundos: number,
): void {
  const { metros, radianos, olhandoEmSegundos, cicloEmSegundos, viradaPorSegundo } = VIEW.olhar;
  const dx = jogador.x - corpo.x;
  const dz = jogador.z - corpo.z;
  let angulo =
    Math.sin(relogio * DESCANSO.olharEmVoltaPorSegundo) * DESCANSO.olharEmVoltaEmRadianos;
  if (Math.hypot(dx, dz) < metros && relogio % cicloEmSegundos < olhandoEmSegundos) {
    const virada = Math.atan2(dx, dz) - corpo.virado;
    angulo = Math.atan2(Math.sin(virada), Math.cos(virada));
  }
  const alvo = Math.max(-radianos, Math.min(radianos, angulo));
  corpo.cabeca += (alvo - corpo.cabeca) * Math.min(1, segundos * viradaPorSegundo);
}
