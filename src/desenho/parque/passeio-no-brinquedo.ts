// O passeio de câmera nos brinquedos e assentos: balança, desce, sobe e volta, ou fica sentado.
import type { PerspectiveCamera } from 'three';
import {
  CICLOS_DO_PASSEIO_DO_BRINQUEDO,
  IDS_DO_BRINQUEDO,
  PASSEIOS_DO_BRINQUEDO,
  SENTAR,
} from '#configuracao/parque/brinquedos';

interface Lugar {
  x: number;
  z: number;
}

function curvaDe(tipo: 'swing' | 'descent' | 'hop', parte: number): number {
  if (tipo === 'swing')
    return Math.sin(parte * Math.PI * 2 * CICLOS_DO_PASSEIO_DO_BRINQUEDO) * (1 - parte);
  if (tipo === 'descent') return (1 - parte) ** 2;
  return Math.sin(parte * Math.PI);
}

/** Leva a câmera ao assento e, no balanço, a faz ir e vir. */
function porNoAssento(
  camera: PerspectiveCamera,
  passeio: NonNullable<(typeof PASSEIOS_DO_BRINQUEDO)[string]>,
  assento: Lugar,
  desvio: readonly [number, number],
  decorrido: number,
  escala: number,
) {
  const peso = Math.min(1, decorrido / SENTAR.assentamentoEmSegundos);
  const [dx, dz] = desvio;
  camera.position.x += (assento.x + dx - camera.position.x) * peso;
  camera.position.z += (assento.z + dz - camera.position.z) * peso;
  camera.position.y += peso * passeio.alturaEmMetros;
  if (passeio.tipo !== 'swing') return;
  // O balanço respeita a opção de movimento: 0% fica parado.
  const onda = Math.sin((decorrido / passeio.segundos) * Math.PI * 2) * Math.min(1, escala) * peso;
  // Vai e volta no eixo do balanço (z), para onde quer que a pessoa olhe.
  camera.position.z += onda * SENTAR.golpeEmMetros;
  camera.position.y += Math.abs(onda) * SENTAR.golpeEmMetros * 0.35;
  camera.rotation.x += onda * passeio.inclinacaoEmRadianos;
}

export function criarPasseioDoBrinquedo() {
  let id: string | null = null;
  let decorrido = 0;
  let assento: Lugar | null = null;
  let from: Lugar = { x: 0, z: 0 };

  /** Sentado: a câmera vai para o assento e só sai quando a pessoa anda. */
  function sentar(camera: PerspectiveCamera, escala: number, jogador: Lugar): void {
    const passeio = id ? PASSEIOS_DO_BRINQUEDO[id] : undefined;
    if (!passeio || !assento) return;
    if (Math.hypot(jogador.x - from.x, jogador.z - from.z) > SENTAR.posicaoEmMetros) {
      id = null;
      return;
    }
    porNoAssento(camera, passeio, assento, SENTAR.desvios[id ?? ''] ?? [0, 0], decorrido, escala);
  }

  return {
    comecar(brinquedo: string, lugar: Lugar | null, jogador: Lugar): void {
      // Os do parque são movidos pelo estado da partida (`park-ride.ts`).
      if (
        !PASSEIOS_DO_BRINQUEDO[brinquedo] ||
        (IDS_DO_BRINQUEDO as readonly string[]).includes(brinquedo)
      )
        return;
      id = brinquedo;
      decorrido = 0;
      assento = lugar;
      from = { x: jogador.x, z: jogador.z };
    },
    /** `scale` é o balanço de câmera das opções: 0 desliga. */
    aplicar(
      camera: PerspectiveCamera,
      quadroEmSegundos: number,
      escala: number,
      jogador: Lugar,
    ): void {
      const passeio = id ? PASSEIOS_DO_BRINQUEDO[id] : undefined;
      if (!passeio) return;
      decorrido += quadroEmSegundos;
      if (passeio.segurada) {
        sentar(camera, escala, jogador);
        return;
      }
      const parte = decorrido / passeio.segundos;
      if (parte >= 1 || escala <= 0) {
        id = null;
        return;
      }
      const curva = curvaDe(passeio.tipo, parte) * Math.min(1, escala);
      camera.position.y += curva * passeio.alturaEmMetros;
      camera.rotation.x += curva * passeio.inclinacaoEmRadianos;
    },
  };
}
