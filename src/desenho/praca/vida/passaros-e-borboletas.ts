// Os pássaros e as borboletas que voltam.
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { REABERTURA as R } from '#configuracao/lixo/area-quase-limpa';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import { comNome, confirmar, reserva } from '#desenho/praca/vida/vida-em-comum';

const matriz = new Matrix4();

const posicao = new Vector3();

const escala = new Vector3();

const virada = new Quaternion();

const PARA_CIMA = new Vector3(0, 1, 0);

const VOLTA_COMPLETA = Math.PI * 2;

const espalhar = (i: number): number => (i * 0.618_034) % 1;

/** Duas asas em V: serve para o pássaro e para a borboleta. */
function asas(vao: number): BufferGeometry {
  const geometria = new BufferGeometry();
  const meio = vao / 2;
  const pontos = [
    0,
    0,
    -vao * 0.18,
    0,
    0,
    vao * 0.18,
    -meio,
    0,
    0,
    0,
    0,
    vao * 0.18,
    0,
    0,
    -vao * 0.18,
    meio,
    0,
    0,
  ];
  geometria.setAttribute('position', new BufferAttribute(new Float32Array(pontos), 3));
  return geometria;
}

export function criarPassaros(cena: Scene) {
  const b = R.passaros;
  const malha = reserva(
    cena,
    asas(b.vaoEmMetros),
    new MeshBasicMaterial({ color: b.cor, side: DoubleSide }),
    b.quantidade,
  );
  /** `voo`: 0 no chão, 1 na altura de sempre. */
  return (quantia: number, tempo: number, voo = 1): void => {
    if (quantia <= 0 && !malha.visible) return;
    for (let i = 0; i < b.quantidade; i++) {
      const angulo =
        espalhar(i) * VOLTA_COMPLETA +
        tempo * b.voltasPorSegundo * VOLTA_COMPLETA * (0.8 + espalhar(i * 5) * 0.4);
      const raio = b.raioEmMetros * (0.55 + espalhar(i * 3) * 0.45);
      posicao.set(
        Math.cos(angulo) * raio,
        (b.alturaEmMetros + espalhar(i * 11) * 4) * voo,
        Math.sin(angulo) * raio - 4,
      );
      const abano = 0.4 + 0.6 * Math.abs(Math.sin(tempo * b.abanosPorSegundo * Math.PI + i));
      escala.set(abano * quantia, quantia, quantia);
      malha.setMatrixAt(
        i,
        matriz.compose(posicao, virada.setFromAxisAngle(PARA_CIMA, -angulo), escala),
      );
    }
    confirmar(malha, quantia > 0);
  };
}

export function criarBorboletas(cena: Scene) {
  const b = R.borboletas;
  const ancoras = BASE_DA_PRACA.items.filter((item) =>
    comNome(item, ['flower-bed', 'planter', 'planter-square', 'sidewalk-tree']),
  );
  const malha = reserva(
    cena,
    asas(b.vaoEmMetros),
    new MeshBasicMaterial({ color: b.cor, side: DoubleSide }),
    b.quantidade,
  );
  return (quantia: number, tempo: number): void => {
    if (quantia <= 0 && !malha.visible) return;
    for (let i = 0; i < b.quantidade; i++) {
      const [x, y, z] = ancoras[i % ancoras.length]?.position ?? [0, 0, 0];
      const fase = tempo * (0.5 + espalhar(i) * 0.6) + i;
      posicao.set(
        x + Math.sin(fase) * b.metrosParaPassear,
        y + b.alturaEmMetros + Math.sin(fase * 2.3) * 0.3,
        z + Math.cos(fase * 1.3) * b.metrosParaPassear,
      );
      const abano = 0.15 + 0.85 * Math.abs(Math.sin(tempo * b.abanosPorSegundo * Math.PI + i));
      escala.set(abano * quantia, quantia, quantia);
      malha.setMatrixAt(
        i,
        matriz.compose(posicao, virada.setFromAxisAngle(PARA_CIMA, fase), escala),
      );
    }
    confirmar(malha, quantia > 0);
  };
}
