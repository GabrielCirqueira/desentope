// As flores que nascem nas áreas limpas.
import {
  CircleGeometry,
  Color,
  DoubleSide,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import { REABERTURA as R } from '#configuracao/lixo/area-quase-limpa';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import { areaDe, comNome, confirmar, reserva } from '#desenho/praca/vida/vida-em-comum';

const matriz = new Matrix4();

const posicao = new Vector3();

const escala = new Vector3();

const virada = new Quaternion();

const cor = new Color();

const VOLTA_COMPLETA = Math.PI * 2;

const espalhar = (i: number): number => (i * 0.618_034) % 1;

/** Flores em volta das peças do mapa, na área de cada uma. */
export function criarFlores(cena: Scene) {
  const f = R.flores;
  const ancoras = BASE_DA_PRACA.items.filter((item) => comNome(item, f.ancoras));
  const quantidade = ancoras.length * f.porAncora;
  const malha = reserva(
    cena,
    new CircleGeometry(f.sizeMeters, 6).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ side: DoubleSide }),
    quantidade,
  );
  for (let i = 0; i < quantidade; i++)
    malha.setColorAt(i, cor.setHex(f.cores[i % f.cores.length] ?? 0));
  let escrito = -1;
  return (vivo: Float32Array): void => {
    const soma = vivo.reduce((total, valor) => total + valor, 0);
    if (soma === escrito) return;
    escrito = soma;
    for (let i = 0; i < quantidade; i++) {
      const ancora = ancoras[Math.floor(i / f.porAncora)];
      if (!ancora) continue;
      const [x, y, z] = ancora.position;
      const angulo = espalhar(i) * VOLTA_COMPLETA;
      const raio = f.anelEmMetros * (0.5 + espalhar(i * 7 + 3));
      posicao.set(
        x + Math.cos(angulo) * raio,
        y + f.alturaEmMetros * espalhar(i * 3 + 1),
        z + Math.sin(angulo) * raio,
      );
      escala.setScalar(vivo[areaDe(x, z)] ?? 0);
      malha.setMatrixAt(i, matriz.compose(posicao, virada.identity(), escala));
    }
    confirmar(malha, soma > 0);
  };
}
