// O vendedor da feira: uma fala de vez em quando, vinda da barraca montada mais perto.
import { VIDA_DO_SOM } from '#configuracao/som/volumes-e-canais';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

const entre = ([minimo, maximo]: readonly number[]): number =>
  (minimo ?? 0) + Math.random() * ((maximo ?? 0) - (minimo ?? 0));

/** A barraca montada mais perto de quem anda. */
function maisPertoBarraca(estado: EstadoDoJogo): { x: number; z: number; metros: number } | null {
  const { jogador } = estado;
  let melhor: { x: number; z: number; metros: number } | null = null;
  for (const [indice, regra] of dadosDe(estado).consertos.entries()) {
    if (!regra.montar || estado.reabertura.consertado[indice] !== true) continue;
    const metros = Math.hypot(regra.x - jogador.x, regra.z - jogador.z);
    if (!melhor || metros < melhor.metros) melhor = { x: regra.x, z: regra.z, metros: metros };
  }
  return melhor;
}

export function criarVendedor(audio: MotorDoAudio) {
  let espera = entre(VIDA_DO_SOM.intervaloDoVendedorEmSegundos);
  return (estado: EstadoDoJogo, dtEmSegundos: number): void => {
    if (estado.regiao !== 'market') return;
    espera -= dtEmSegundos;
    if (espera > 0) return;
    espera = entre(VIDA_DO_SOM.intervaloDoVendedorEmSegundos);
    const melhor = maisPertoBarraca(estado);
    if (!melhor || melhor.metros > VIDA_DO_SOM.escutaDoVendedorEmMetros) return;
    const { jogador } = estado;
    // O yaw 0 olha para -Z: o lado vem do seno do ângulo até a barraca.
    const lado = Math.sin(
      Math.atan2(melhor.x - jogador.x, melhor.z - jogador.z) + jogador.giro + Math.PI,
    );
    const volume = 1 - melhor.metros / VIDA_DO_SOM.escutaDoVendedorEmMetros;
    audio.tocar('vendor', volume, 0, 1, lado * VIDA_DO_SOM.forcaDoLadoDoVendedor);
  };
}
