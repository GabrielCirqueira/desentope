// A tampa da caçamba, que bate no fim da venda. O modelo não tem tampa: ela é montada aqui
// com a cor e o material dele.
import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  Group,
  Mesh,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DESENHO_DA_VENDA } from '#configuracao/jogador/pontos-de-uso';

const { tampa: TAMPA } = DESENHO_DA_VENDA;

/** A cor mais usada na caçamba, como ponto da paleta. */
function corPrincipal(geometria: BufferGeometry): [number, number] {
  const uv = geometria.getAttribute('uv');
  const visto = new Map<string, number>();
  let melhor: [number, number] = [0, 0];
  let mais = 0;
  for (let i = 0; i < uv.count; i++) {
    const chave = `${uv.getX(i).toFixed(4)}|${uv.getY(i).toFixed(4)}`;
    const quantidade = (visto.get(chave) ?? 0) + 1;
    visto.set(chave, quantidade);
    if (quantidade <= mais) continue;
    mais = quantidade;
    melhor = [uv.getX(i), uv.getY(i)];
  }
  return melhor;
}

/** Uma chapa com duas nervuras e um puxador, com a dobradiça na origem. */
function geometriaDaTampa(cor: [number, number]): BufferGeometry {
  const { size: tamanho, nervuraEmMetros } = TAMPA;
  const placa = new BoxGeometry(tamanho.x, tamanho.y, tamanho.z).translate(0, 0, tamanho.z / 2);
  const nervuras = [-0.3, 0.3].map((parte) =>
    new BoxGeometry(nervuraEmMetros, nervuraEmMetros, tamanho.z * 0.9).translate(
      parte * tamanho.x,
      tamanho.y / 2 + nervuraEmMetros / 2,
      tamanho.z / 2,
    ),
  );
  const pegada = new BoxGeometry(tamanho.x * 0.3, nervuraEmMetros, nervuraEmMetros);
  pegada.translate(0, 0, tamanho.z + nervuraEmMetros / 2);
  const pecas = [placa, ...nervuras, pegada];
  const juntado = mergeGeometries(pecas);
  for (const peca of pecas) peca.dispose();
  const uv = juntado.getAttribute('uv');
  const plano = new Float32Array(uv.count * 2);
  for (let i = 0; i < uv.count; i++) plano.set(cor, i * 2);
  juntado.setAttribute('uv', new BufferAttribute(plano, 2));
  return juntado;
}

export function criarTampa(cacamba: Object3D, cuba: Object3D) {
  let origem: Mesh | null = null;
  cuba.traverse((filho) => {
    if (!origem && filho instanceof Mesh) origem = filho;
  });
  const corpo = origem as Mesh | null;
  if (!corpo) throw new Error('A caçamba não tem malha');
  const malha = new Mesh(geometriaDaTampa(corPrincipal(corpo.geometry)), corpo.material);
  malha.castShadow = true;
  malha.receiveShadow = true;
  const dobradica = new Group();
  dobradica.name = 'tampa';
  dobradica.add(malha);
  dobradica.position.set(TAMPA.dobradica.x, TAMPA.dobradica.y, TAMPA.dobradica.z);
  dobradica.rotation.x = -TAMPA.abertoEmRadianos;
  cacamba.add(dobradica);
  dobradica.updateMatrixWorld(true);
  // -1: aberta, parada.
  let segundos = -1;
  /** Com a carga cheia ela quica mais alto. */
  let forca = 1;

  /** O quanto está aberta: cai, quica, descansa fechada e abre devagar. */
  const angulo = (): number => {
    if (segundos < TAMPA.quedaEmSegundos)
      return TAMPA.abertoEmRadianos * (1 - (segundos / TAMPA.quedaEmSegundos) ** 2);
    const quicou = segundos - TAMPA.quedaEmSegundos;
    if (quicou < TAMPA.quiqueEmSegundos)
      return forca * TAMPA.quiqueEmRadianos * Math.sin((Math.PI * quicou) / TAMPA.quiqueEmSegundos);
    const abertura = quicou - TAMPA.quiqueEmSegundos - TAMPA.descansoEmSegundos;
    if (abertura <= 0) return 0;
    const parte = Math.min(1, abertura / TAMPA.abertoEmSegundos);
    return TAMPA.abertoEmRadianos * parte * parte * (3 - 2 * parte);
  };

  return {
    batida(vezes: number): void {
      segundos = 0;
      forca = vezes;
    },
    /** Vai vender de novo: não espera a tampa abrir sozinha. */
    abrir(): void {
      if (segundos < 0) return;
      const fechado = TAMPA.quedaEmSegundos + TAMPA.quiqueEmSegundos + TAMPA.descansoEmSegundos;
      if (segundos < fechado) segundos = fechado;
    },
    atualizar(dtEmSegundos: number): void {
      if (segundos < 0) return;
      segundos += dtEmSegundos;
      const { quedaEmSegundos, quiqueEmSegundos, descansoEmSegundos, abertoEmSegundos } = TAMPA;
      dobradica.rotation.x = -angulo();
      if (segundos > quedaEmSegundos + quiqueEmSegundos + descansoEmSegundos + abertoEmSegundos)
        segundos = -1;
      dobradica.updateMatrix();
      dobradica.updateMatrixWorld(true);
    },
  };
}
