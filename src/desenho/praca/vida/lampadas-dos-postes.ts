// A luz dos postes que voltam a acender.
import {
  AdditiveBlending,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  type Scene,
  SphereGeometry,
  Vector3,
} from 'three';
import { REABERTURA as R } from '#configuracao/lixo/area-quase-limpa';
import { CONSERTOS } from '#configuracao/reabertura/consertos';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import { areaDe, comNome, confirmar, reserva } from '#desenho/praca/vida/vida-em-comum';

const matriz = new Matrix4();

const posicao = new Vector3();

const escala = new Vector3();

const virada = new Quaternion();

/** O brilho em cada poste, aceso quando a área dele está pronta (ou a praça toda). */
export const CONSERTO_DA_LAMPADA = CONSERTOS.findIndex((item) => item.inteiro === 'lamp-post');

/** De dia só a lâmpada; o halo cresce conforme o sol baixa. */
export function tamanhoDoHalo(elevacaoDoSolEmGraus: number): number {
  const { solAltoEmGraus: alto, solBaixoEmGraus: baixo, parteDeDia } = R.lampadas;
  const escuro = Math.min(1, Math.max(0, (alto - elevacaoDoSolEmGraus) / (alto - baixo)));
  return parteDeDia + (1 - parteDeDia) * escuro;
}

export function criarLampadas(cena: Scene) {
  const l = R.lampadas;
  const lampadas = BASE_DA_PRACA.items.filter((item) => comNome(item, [l.model]));
  const malha = reserva(
    cena,
    new SphereGeometry(l.raioEmMetros, 10, 8),
    new MeshBasicMaterial({
      color: l.cor,
      transparent: true,
      opacity: l.opacidade,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    lampadas.length,
  );
  let escrito = -1;
  const poste = CONSERTOS.find((item) => item.inteiro === l.model) ?? { x: 0, z: 0 };
  return (vivo: Float32Array, terminado: number, consertado: boolean, sol: number): void => {
    const halo = tamanhoDoHalo(sol);
    const soma = vivo.reduce(
      (total, valor) => total + valor,
      terminado * 100 + (consertado ? 1000 : 0) + Math.round(halo * 50) * 1e4,
    );
    if (soma === escrito) return;
    escrito = soma;
    for (const [i, lampada] of lampadas.entries()) {
      const [x, y, z] = lampada.position;
      const aceso = Math.max(terminado, vivo[areaDe(x, z)] ?? 0);
      // O poste consertado acende os da área dele, mais fortes.
      const reforcado = consertado && areaDe(x, z) === areaDe(poste.x, poste.z);
      escala.setScalar((reforcado ? Math.max(1, aceso) * l.reforco : aceso) * halo);
      malha.setMatrixAt(
        i,
        matriz.compose(posicao.set(x, y + l.cabecaEmMetros, z), virada.identity(), escala),
      );
    }
    confirmar(malha, soma > 0);
  };
}
