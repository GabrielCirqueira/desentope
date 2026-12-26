// O ralo: a luz que chama quando ele libera, a grade que sai, o redemoinho e a água descendo.
import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  type Object3D,
  Quaternion,
  RingGeometry,
  type Scene,
  Vector3,
} from 'three';
import { DESENHO_DO_RALO as V } from '#configuracao/agua/ralo-na-tela';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { MODELO_DO_RALO } from '#configuracao/lixo/espalhamento';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const matriz = new Matrix4();
const posicao = new Vector3();
const escala = new Vector3();
const virada = new Quaternion();
const PARA_CIMA = new Vector3(0, 1, 0);
const cor = new Color();

/** A água da tela desce devagar atrás da água das regras. */
function criarSuavizarDaAgua() {
  let mostrado = Number.NaN;
  const velocidade = V.passoEmMetros / V.quedaEmSegundos;
  return (alvo: number, dtEmSegundos: number, escoando: boolean): number => {
    if (escoando || Number.isNaN(mostrado) || Math.abs(alvo - mostrado) > V.encaixeEmMetros)
      mostrado = alvo;
    const passo = velocidade * dtEmSegundos;
    mostrado += Math.max(-passo, Math.min(passo, alvo - mostrado));
    return mostrado;
  };
}

function brilho(opacidade: number): MeshBasicMaterial {
  return new MeshBasicMaterial({
    color: V.farol.cor,
    transparent: true,
    opacity: opacidade,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    fog: false,
  });
}

function repetido(cena: Scene, geometria: RingGeometry | CylinderGeometry, quantidade: number) {
  const malha = new InstancedMesh(geometria, brilho(V.farol.opacidade), quantidade);
  malha.count = 0;
  malha.frustumCulled = false;
  // Depois da água, para ela não passar por cima.
  malha.renderOrder = 2;
  cena.add(malha);
  return malha;
}

/** Anel e feixe sobre cada ralo liberado. */
function criarFarois(cena: Scene) {
  const b = V.farol;
  const anel = repetido(
    cena,
    new RingGeometry(b.anelInternoEmMetros, b.anelExternoEmMetros, 32).rotateX(-Math.PI / 2),
    AREAS.length,
  );
  const facho = repetido(
    cena,
    new CylinderGeometry(
      b.raioDoFachoEmMetros,
      b.raioDoFachoEmMetros,
      b.alturaDoFachoEmMetros,
      12,
      1,
      true,
    ).translate(0, b.alturaDoFachoEmMetros / 2, 0),
    AREAS.length,
  );
  let tempo = 0;
  return (estado: EstadoDoJogo, agua: number, dtEmSegundos: number): void => {
    tempo += dtEmSegundos;
    let quantidade = 0;
    for (const alvo of estado.alvos) {
      if (alvo.tipo !== 'drain' || alvo.pecasRestantes === 0) continue;
      if (raloRestanteParaLimpo(estado, alvo.area) > 0) continue;
      matriz.makeTranslation(alvo.x, Math.max(alvo.y, agua) + b.elevacaoEmMetros, alvo.z);
      anel.setMatrixAt(quantidade, matriz);
      facho.setMatrixAt(quantidade, matriz);
      quantidade++;
    }
    const onda = Math.sin(tempo * b.pulsosPorSegundo * Math.PI * 2);
    (anel.material as MeshBasicMaterial).opacity =
      (b.opacidade + b.opacidadeDoPulso * onda) * pegarBrilho(cena);
    (facho.material as MeshBasicMaterial).opacity =
      (b.opacidade + b.opacidadeDoPulso * onda) * 0.7 * pegarBrilho(cena);
    anel.count = facho.count = quantidade;
    anel.instanceMatrix.needsUpdate = facho.instanceMatrix.needsUpdate = true;
  };
}

/** A grade gira 90°, sobe e some. */
function criarGrelha(cena: Scene, modelos: AcervoDeModelos) {
  const parte = modelos.pegarModelo(MODELO_DO_RALO).getObjectByName('grate');
  if (!parte) throw new Error('O ralo não tem a parte grate');
  const grelha: Object3D = parte.clone(true);
  grelha.visible = false;
  grelha.matrixAutoUpdate = true;
  cena.add(grelha);
  let tempo = -1;
  let base = 0;
  return {
    comecar(x: number, y: number, z: number): void {
      tempo = 0;
      base = y;
      grelha.position.set(x, y, z);
      grelha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (tempo < 0) return;
      tempo += dtEmSegundos;
      const { viradaEmSegundos, viradaEmRadianos, saidaEmSegundos, alturaDaSaidaEmMetros } =
        V.grelha;
      grelha.rotation.y = viradaEmRadianos * Math.min(1, tempo / viradaEmSegundos);
      const paraFora = Math.max(0, Math.min(1, (tempo - viradaEmSegundos) / saidaEmSegundos));
      grelha.position.y = base + alturaDaSaidaEmMetros * paraFora;
      grelha.scale.setScalar(1 - paraFora);
      if (paraFora >= 1) {
        tempo = -1;
        grelha.visible = false;
      }
    },
  };
}

/** Folhas e espuma rodando para dentro do ralo. */
function criarRedemoinho(cena: Scene) {
  const w = V.redemoinho;
  const geometria = new CircleGeometry(w.sizeMeters, 5).rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  const malha = new InstancedMesh(geometria, material, w.pecas);
  for (let i = 0; i < w.pecas; i++) {
    const folha = i % w.intervaloDaFolha === 0;
    const tom = folha
      ? (w.coresDaFolha[i % w.coresDaFolha.length] ?? w.corDaEspuma)
      : w.corDaEspuma;
    malha.setColorAt(i, cor.setHex(tom));
  }
  malha.visible = false;
  malha.frustumCulled = false;
  malha.renderOrder = 2;
  cena.add(malha);
  let tempo = -1;
  let cx = 0;
  let cz = 0;

  const colocar = (i: number, agua: number): void => {
    // Cada peça parte de um raio e de um ângulo próprios, sem sorteio.
    const semente = (i * 0.618_034) % 1;
    const progresso = (tempo / w.segundos + semente) % 1;
    const raio = w.raioEmMetros * (1 - progresso);
    const angulo =
      semente * Math.PI * 2 + (tempo + progresso * 2) * w.voltasPorSegundo * Math.PI * 2;
    posicao.set(cx + Math.cos(angulo) * raio, agua + 0.05, cz + Math.sin(angulo) * raio);
    // Nasce e morre pequena, e tudo some no fim.
    escala.setScalar(Math.sin(progresso * Math.PI) * Math.min(1, (w.segundos - tempo) * 2));
    malha.setMatrixAt(
      i,
      matriz.compose(posicao, virada.setFromAxisAngle(PARA_CIMA, angulo), escala),
    );
  };

  return {
    comecar(x: number, z: number): void {
      tempo = 0;
      cx = x;
      cz = z;
      malha.visible = true;
    },
    atualizar(agua: number, dtEmSegundos: number): void {
      if (tempo < 0) return;
      tempo += dtEmSegundos;
      if (tempo >= w.segundos) {
        tempo = -1;
        malha.visible = false;
        return;
      }
      for (let i = 0; i < w.pecas; i++) colocar(i, agua);
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}

export function criarDesenhoDoRalo(cena: Scene, modelos: AcervoDeModelos) {
  const suavizar = criarSuavizarDaAgua();
  const farois = criarFarois(cena);
  const grelha = criarGrelha(cena, modelos);
  const redemoinho = criarRedemoinho(cena);
  let agua = 0;
  return {
    /** A altura da água a desenhar neste quadro. */
    regar(estado: EstadoDoJogo, dtEmSegundos: number, troca?: number): number {
      const escoando = estado.finale.etapa === 'draining';
      agua = troca ?? suavizar(pegarAguaDaPracaEmMetros(estado), dtEmSegundos, escoando);
      return agua;
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      farois(estado, agua, dtEmSegundos);
      grelha.atualizar(dtEmSegundos);
      redemoinho.atualizar(agua, dtEmSegundos);
    },
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'targetCleared') return;
      const alvo = estado.alvos[evento.alvo];
      if (alvo?.tipo !== 'drain') return;
      grelha.comecar(alvo.x, Math.max(alvo.y, agua), alvo.z);
      redemoinho.comecar(alvo.x, alvo.z);
    },
  };
}
