// Notas do piano, bolas da sinuca e papéis do arquivo. Cada um é uma instância só, criada na
// carga; nada nasce no meio da partida.
import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  DoubleSide,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  type Scene,
  SphereGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EFEITOS_DO_GRANDE } from '#configuracao/lixo/tipos-de-alvo';
import { ESPETACULO_DO_GRANDE } from '#configuracao/objetos-grandes/espetaculo';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const provisorio = new Object3D();
const tom = new Color();

type Pose = (i: number, segundos: number) => void;

function criarEspetaculo(
  cena: Scene,
  geometria: BufferGeometry,
  material: MeshBasicMaterial,
  quantidade: number,
  vidaEmSegundos: number,
  pose: Pose,
) {
  const malha = new InstancedMesh(geometria, material, quantidade);
  malha.visible = false;
  malha.frustumCulled = false;
  cena.add(malha);
  const origem = { x: 0, y: 0, z: 0 };
  let tempo = vidaEmSegundos;
  return {
    malha,
    origem,
    correndo: () => tempo < vidaEmSegundos,
    comecar(x: number, y: number, z: number): void {
      Object.assign(origem, { x, y, z });
      tempo = 0;
      malha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (!malha.visible) return;
      tempo += dtEmSegundos;
      for (let i = 0; i < quantidade; i++) {
        provisorio.scale.setScalar(1);
        provisorio.rotation.set(0, 0, 0);
        pose(i, tempo);
        provisorio.updateMatrix();
        malha.setMatrixAt(i, provisorio.matrix);
      }
      malha.instanceMatrix.needsUpdate = true;
      malha.visible = tempo < vidaEmSegundos;
    },
    dispose(): void {
      cena.remove(malha);
      geometria.dispose();
      material.dispose();
      malha.dispose();
    },
  };
}

/** Uma colcheia: a cabeça, a haste e a bandeirola. */
function geometriaDoBilhete(tamanho: number): BufferGeometry {
  const cabeca = new SphereGeometry(tamanho * 0.3, 10, 8);
  cabeca.scale(1.2, 0.85, 1);
  const caule = new BoxGeometry(tamanho * 0.08, tamanho, tamanho * 0.08);
  caule.translate(tamanho * 0.3, tamanho * 0.5, 0);
  const marca = new BoxGeometry(tamanho * 0.35, tamanho * 0.14, tamanho * 0.08);
  marca.translate(tamanho * 0.45, tamanho * 0.93, 0);
  return mergeGeometries([cabeca, caule, marca]);
}

function criarNotas(cena: Scene) {
  const {
    quantidade,
    segundos,
    subidaEmMetros,
    inicioEmMetros,
    espalhamentoEmMetros,
    sizeMeters: tamanhoEmMetros,
    cor,
  } = ESPETACULO_DO_GRANDE.notas;
  const material = new MeshBasicMaterial({ color: cor });
  const mostrar = criarEspetaculo(
    cena,
    geometriaDoBilhete(tamanhoEmMetros),
    material,
    quantidade,
    segundos,
    (i, tempo) => {
      const parte = tempo / segundos;
      const lado = (i - (quantidade - 1) / 2) * espalhamentoEmMetros;
      const atraso = Math.max(0, parte - i * 0.12);
      provisorio.position.set(
        mostrar.origem.x + lado + Math.sin(tempo * 6 + i) * 0.06,
        mostrar.origem.y + inicioEmMetros + atraso * subidaEmMetros,
        mostrar.origem.z,
      );
      provisorio.rotation.z = Math.sin(tempo * 5 + i * 2) * 0.25;
    },
  );
  return mostrar;
}

function criarBolas(cena: Scene) {
  const { quantidade, segundos, raioEmMetros, inicioEmMetros, metrosPorSegundo, arrasto, cores } =
    ESPETACULO_DO_GRANDE.bolas;
  const geometria = new SphereGeometry(raioEmMetros, 12, 8);
  const material = new MeshBasicMaterial({ color: 0xffffff });
  const mostrar = criarEspetaculo(cena, geometria, material, quantidade, segundos, (i, tempo) => {
    const angulo = i * 2.4;
    const rolado =
      (metrosPorSegundo * (0.7 + (i % 3) * 0.3) * (1 - Math.exp(-arrasto * tempo))) / arrasto;
    // Saem da altura do tampo, caem e rolam.
    const queda = Math.max(raioEmMetros, inicioEmMetros - 4.9 * tempo * tempo);
    provisorio.position.set(
      mostrar.origem.x + Math.cos(angulo) * (0.3 + rolado),
      mostrar.origem.y + queda,
      mostrar.origem.z + Math.sin(angulo) * (0.3 + rolado),
    );
    provisorio.rotation.set(rolado / raioEmMetros, angulo, 0);
    if (tempo > segundos - 0.5) provisorio.scale.setScalar((segundos - tempo) * 2);
  });
  for (let i = 0; i < quantidade; i++) {
    mostrar.malha.setColorAt(i, tom.setHex(cores[i % cores.length] ?? 0xffffff));
  }
  return mostrar;
}

function criarPapeis(cena: Scene) {
  const p = ESPETACULO_DO_GRANDE.papeis;
  const geometria = new PlaneGeometry(p.larguraEmMetros, p.alturaEmMetros);
  const material = new MeshBasicMaterial({ color: p.cor, side: DoubleSide });
  const mostrar = criarEspetaculo(
    cena,
    geometria,
    material,
    p.quantidade,
    p.segundos,
    (i, tempo) => {
      const angulo = i * 2.4;
      const paraCima = p.paraCimaEmMetrosPorSegundo * (0.7 + (i % 4) * 0.15);
      const subindo = Math.min(tempo, paraCima / p.gravidade);
      const topo = p.inicioEmMetros + paraCima * subindo - 0.5 * p.gravidade * subindo * subindo;
      const y = Math.max(p.chaoEmMetros, topo - p.quedaEmMetrosPorSegundo * (tempo - subindo));
      const voando = y > p.chaoEmMetros;
      const longe = p.paraForaEmMetrosPorSegundo * Math.min(tempo, 1.2);
      const gingado = voando
        ? Math.sin(tempo * p.gingadoEmHertz * Math.PI * 2 + i) * p.gingadoEmMetros
        : 0;
      provisorio.position.set(
        mostrar.origem.x + Math.cos(angulo) * longe + gingado,
        mostrar.origem.y + y + i * 0.001,
        mostrar.origem.z + Math.sin(angulo) * longe,
      );
      provisorio.rotation.set(voando ? Math.sin(tempo * 5 + i) : -Math.PI / 2, 0, angulo);
      if (tempo > p.segundos - 0.5) provisorio.scale.setScalar((p.segundos - tempo) * 2);
    },
  );
  return mostrar;
}

/** A água da caixa: ondas que abrem até o raio que ela lava. */
function criarDerramamento(cena: Scene) {
  const { aneis, segundos, abertoEmSegundos, cor, opacidade, elevacaoEmMetros, parteDoVao } =
    ESPETACULO_DO_GRANDE.derramamento;
  const geometria = new RingGeometry(0.55, 1, 40);
  geometria.rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({
    color: cor,
    transparent: true,
    opacity: opacidade,
    depthWrite: false,
  });
  const mostrar = criarEspetaculo(cena, geometria, material, aneis, segundos, (i, tempo) => {
    const aberto = Math.min(1, Math.max(0, tempo / abertoEmSegundos - i * parteDoVao));
    provisorio.position.set(
      mostrar.origem.x,
      mostrar.origem.y + elevacaoEmMetros * (i + 1),
      mostrar.origem.z,
    );
    provisorio.scale.setScalar(
      Math.max(0.001, aberto * EFEITOS_DO_GRANDE.lavagemDaCaixaDaguaEmMetros),
    );
    material.opacity = opacidade * Math.min(1, (segundos - tempo) * 1.5);
  });
  return mostrar;
}

export function criarExtrasDoGrande(cena: Scene) {
  const notas = criarNotas(cena);
  const bolas = criarBolas(cena);
  const papeis = criarPapeis(cena);
  const derramamento = criarDerramamento(cena);
  const porModelo: Record<string, typeof notas | undefined> = {
    'water-tank': derramamento,
    piano: notas,
    'pool-table': bolas,
    'filing-cabinet': papeis,
  };
  let quietoAte = 0;
  let relogio = 0;
  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'grandeSolto' && evento.type !== 'alvoAtingido') return;
      const alvo = estado.alvos[evento.alvo];
      const mostrar = porModelo[alvo?.model ?? ''];
      if (!alvo || !mostrar) return;
      // Só o piano reage a cada tranco; os outros, quando saem.
      if (evento.type === 'alvoAtingido' && (mostrar !== notas || relogio < quietoAte)) return;
      quietoAte = relogio + ESPETACULO_DO_GRANDE.notas.vaoEmSegundos;
      // Com o chão alagado, as coisas caem na água, e não debaixo dela.
      mostrar.comecar(alvo.x, Math.max(alvo.y, pegarAguaDaPracaEmMetros(estado)), alvo.z);
    },
    atualizar(dtEmSegundos: number): void {
      relogio += dtEmSegundos;
      notas.atualizar(dtEmSegundos);
      bolas.atualizar(dtEmSegundos);
      papeis.atualizar(dtEmSegundos);
      derramamento.atualizar(dtEmSegundos);
    },
    dispose(): void {
      notas.dispose();
      bolas.dispose();
      papeis.dispose();
      derramamento.dispose();
    },
  };
}
