// A praça voltando à vida: flores e luminárias por área; pássaros, fonte e borboletas pelo total.
// Tudo sai do estado: um jogo salvo abre já com o que ele tinha.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  type Scene,
  SphereGeometry,
  Vector3,
} from 'three';
import { REABERTURA as R } from '#configuracao/lixo/area-quase-limpa';
import { CENTROS_DA_AREA } from '#configuracao/lixo/espalhamento';
import { CONSERTOS } from '#configuracao/reabertura/consertos';
import { BASE_DA_PRACA, type ItemDoMapa } from '#configuracao/regioes/mapa';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { UNIFORMES_DA_REABERTURA } from '#desenho/praca/copas-que-voltam';
import { ehAreaLimpa } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';

const matriz = new Matrix4();
const posicao = new Vector3();
const escala = new Vector3();
const virada = new Quaternion();
const PARA_CIMA = new Vector3(0, 1, 0);
const cor = new Color();
const VOLTA_COMPLETA = Math.PI * 2;
const espalhar = (i: number): number => (i * 0.618_034) % 1;

function areaDe(x: number, z: number): number {
  let melhor = 0;
  let distancia = Number.POSITIVE_INFINITY;
  for (const [area, [cx, cz]] of CENTROS_DA_AREA.entries()) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < distancia) [melhor, distancia] = [area, d];
  }
  return melhor;
}

const comNome = (item: ItemDoMapa, nomes: readonly string[]): boolean =>
  nomes.includes(item.model.split('/').pop() ?? item.model);

/** Vai de onde está até `goal` em `changeSeconds`; na primeira vez, direto (jogo aberto). */
function criarSuavizar(tamanho: number) {
  const valor = new Float32Array(tamanho);
  let fresco = true;
  return {
    valor,
    passo(meta: (i: number) => number, dtEmSegundos: number): void {
      const maximo = fresco ? 1 : dtEmSegundos / R.mudancaEmSegundos;
      for (let i = 0; i < tamanho; i++) {
        valor[i] = (valor[i] ?? 0) + Math.max(-maximo, Math.min(maximo, meta(i) - (valor[i] ?? 0)));
      }
      fresco = false;
    },
  };
}

function reserva(
  cena: Scene,
  geometria: BufferGeometry,
  material: MeshBasicMaterial,
  quantidade: number,
) {
  const malha = new InstancedMesh(geometria, material, quantidade);
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  return malha;
}

function confirmar(malha: InstancedMesh, visivel: boolean): void {
  malha.visible = visivel;
  malha.instanceMatrix.needsUpdate = true;
}

/** Flores em volta das peças do mapa, na área de cada uma. */
function criarFlores(cena: Scene) {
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

/** O brilho em cada poste, aceso quando a área dele está pronta (ou a praça toda). */
const CONSERTO_DA_LAMPADA = CONSERTOS.findIndex((item) => item.inteiro === 'lamp-post');

function criarLampadas(cena: Scene) {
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
  return (vivo: Float32Array, terminado: number, consertado: boolean): void => {
    const soma = vivo.reduce(
      (total, valor) => total + valor,
      terminado * 100 + (consertado ? 1000 : 0),
    );
    if (soma === escrito) return;
    escrito = soma;
    for (const [i, lampada] of lampadas.entries()) {
      const [x, y, z] = lampada.position;
      const aceso = Math.max(terminado, vivo[areaDe(x, z)] ?? 0);
      // O poste consertado acende os da área dele, mais fortes (tópico 165).
      const reforcado = consertado && areaDe(x, z) === areaDe(poste.x, poste.z);
      escala.setScalar(reforcado ? Math.max(1, aceso) * l.reforco : aceso);
      malha.setMatrixAt(
        i,
        matriz.compose(posicao.set(x, y + l.cabecaEmMetros, z), virada.identity(), escala),
      );
    }
    confirmar(malha, soma > 0);
  };
}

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

function criarPassaros(cena: Scene) {
  const b = R.passaros;
  const malha = reserva(
    cena,
    asas(b.vaoEmMetros),
    new MeshBasicMaterial({ color: b.cor, side: DoubleSide }),
    b.quantidade,
  );
  return (quantia: number, tempo: number): void => {
    if (quantia <= 0 && !malha.visible) return;
    for (let i = 0; i < b.quantidade; i++) {
      const angulo =
        espalhar(i) * VOLTA_COMPLETA +
        tempo * b.voltasPorSegundo * VOLTA_COMPLETA * (0.8 + espalhar(i * 5) * 0.4);
      const raio = b.raioEmMetros * (0.55 + espalhar(i * 3) * 0.45);
      posicao.set(
        Math.cos(angulo) * raio,
        b.alturaEmMetros + espalhar(i * 11) * 4,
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

function criarBorboletas(cena: Scene) {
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

/** A fonte fica na calçada o tempo todo, seca; a água sai quando a praça chega a 75%. */
function criarFonte(cena: Scene, modelos: AcervoDeModelos) {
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

export function criarVidaDoAmbiente(cena: Scene, modelos: AcervoDeModelos) {
  const flores = criarFlores(cena);
  const lampadas = criarLampadas(cena);
  const passaros = criarPassaros(cena);
  const borboletas = criarBorboletas(cena);
  const fonte = criarFonte(cena, modelos);
  const areas = criarSuavizar(CENTROS_DA_AREA.length);
  // Pássaros, fonte e luzes finais.
  const total = criarSuavizar(3);
  const marcas = [R.passarosEm, R.fonteEm, R.lampadasEm];
  let tempo = 0;
  return (estado: EstadoDoJogo, dtEmSegundos: number): void => {
    tempo += dtEmSegundos;
    const parte = pegarLimpoEmPorcentagem(estado) / 100;
    areas.passo((i) => (ehAreaLimpa(estado, i) ? 1 : 0), dtEmSegundos);
    total.passo((i) => (parte >= (marcas[i] ?? 1) ? 1 : 0), dtEmSegundos);
    UNIFORMES_DA_REABERTURA.uAlive.value.set(areas.valor);
    const [asa = 0, agua = 0, terminado = 0] = total.valor;
    flores(areas.valor);
    lampadas(areas.valor, terminado, estado.reabertura.consertado[CONSERTO_DA_LAMPADA] === true);
    passaros(asa, tempo);
    borboletas(agua, tempo);
    fonte(agua, tempo);
  };
}
