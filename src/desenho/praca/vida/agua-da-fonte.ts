// A água que volta à fonte.
import { Matrix4, MeshBasicMaterial, Quaternion, type Scene, SphereGeometry, Vector3 } from 'three';
import { REABERTURA as R } from '#configuracao/lixo/area-quase-limpa';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { confirmar, reserva } from '#desenho/praca/vida/vida-em-comum';

const matriz = new Matrix4();

const posicao = new Vector3();

const escala = new Vector3();

const virada = new Quaternion();

const VOLTA_COMPLETA = Math.PI * 2;

const espalhar = (i: number): number => (i * 0.618_034) % 1;

/** A fonte fica na calçada o tempo todo, seca; a água sai quando a praça chega a 75%. */
export function criarFonte(cena: Scene, modelos: AcervoDeModelos) {
  const f = R.fountain;
  const fonte = modelos.pegarModelo('fountain').clone();
  fonte.position.set(f.x, f.y, f.z);
  cena.add(fonte);
  const malha = reserva(
    cena,
    new SphereGeometry(f.quedaEmMetros, 6, 4),
    new MeshBasicMaterial({ color: f.corDoJato }),
    f.pingos,
  );
  return (quantia: number, tempo: number): void => {
    if (quantia <= 0 && !malha.visible) return;
    for (let i = 0; i < f.pingos; i++) {
      const vida = (tempo / f.cicloEmSegundos + espalhar(i)) % 1;
      const angulo = espalhar(i * 7) * VOLTA_COMPLETA;
      const alcance = f.espalhamentoEmMetros * vida * (0.6 + espalhar(i * 13) * 0.4);
      const subida = 4 * vida * (1 - vida) * f.jatoEmMetros - vida * f.inicioEmMetros * 0.6;
      posicao.set(
        f.x + Math.cos(angulo) * alcance,
        f.y + f.inicioEmMetros + subida,
        f.z + Math.sin(angulo) * alcance,
      );
      escala.setScalar(quantia);
      malha.setMatrixAt(i, matriz.compose(posicao, virada.identity(), escala));
    }
    confirmar(malha, quantia > 0);
  };
}
