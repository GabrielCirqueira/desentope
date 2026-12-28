// A pá: mergulha, sobe com o torrão crescendo e joga por cima do ombro.

import { Group, type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { DESENHO_DA_PA, type DesvioDaPose } from '#configuracao/ferramentas/pa/pa-na-tela';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { DesvioDaMao } from '#desenho/ferramentas/comum/comportamento';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { limitarPedaco, medirModelo } from '#desenho/ferramentas/golpe/longe-da-camera';
import { materialDe } from '#regras/ferramentas/comum/posse-e-troca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

type Torrao = keyof typeof DESENHO_DA_PA.torroes;
const TORROES = Object.keys(DESENHO_DA_PA.torroes) as Torrao[];
const DESCANSO: DesvioDaPose = { mover: [0, 0, 0], inclinacao: [0, 0, 0] };
const from = new Vector3();
const ate = new Vector3();

const suave = (t: number): number => t * t * (3 - 2 * t);

/** Escreve em `out` o meio do caminho entre dois lugares. */
export function misturarPose(
  a: DesvioDaPose,
  b: DesvioDaPose,
  t: number,
  saida: DesvioDaMao,
): void {
  const lugar = (from: number, ate: number): number => from + (ate - from) * t;
  saida.mover.set(
    lugar(a.mover[0], b.mover[0]),
    lugar(a.mover[1], b.mover[1]),
    lugar(a.mover[2], b.mover[2]),
  );
  saida.inclinacao.set(
    lugar(a.inclinacao[0], b.inclinacao[0]),
    lugar(a.inclinacao[1], b.inclinacao[1]),
    lugar(a.inclinacao[2], b.inclinacao[2]),
  );
}

/** Um torrão de cada material, para a lâmina e para o ar. */
function criarTorroes(modelos: AcervoDeModelos): Map<Torrao, Object3D> {
  return new Map(
    TORROES.map((id) => {
      const torrao = modelos.pegarModelo(DESENHO_DA_PA.torroes[id]).clone();
      torrao.userData.medidaEmMetros = medirModelo(torrao);
      return [id, torrao];
    }),
  );
}

/** A pá com um torrão preso à lâmina, que nasce escondido. */
export function carregarPa(modelo: Object3D, modelos: AcervoDeModelos): Group {
  const grupo = new Group();
  grupo.add(modelo.clone());
  for (const [id, torrao] of criarTorroes(modelos)) {
    torrao.name = `clod-${id}`;
    torrao.position.fromArray(DESENHO_DA_PA.posicaoDoTorrao);
    // Deitada na mão, o lado de cima da lâmina é o de trás do modelo.
    torrao.rotation.x = -Math.PI / 2;
    torrao.visible = false;
    grupo.add(torrao);
  }
  return grupo;
}

/** Onde a mão põe a pá: mergulhando, erguida com a carga ou jogando (`jogado` em segundos). */
function poseDaPa(jogado: number, carga: number, saida: DesvioDaMao): void {
  const { parteDoMergulho, mergulho, erguido, arremessoEmSegundos, arremessoParaCimaParte } =
    DESENHO_DA_PA;
  if (jogado < arremessoEmSegundos) {
    const t = jogado / arremessoEmSegundos;
    if (t < arremessoParaCimaParte)
      misturarPose(erguido, DESENHO_DA_PA.jogado, suave(t / arremessoParaCimaParte), saida);
    else
      misturarPose(
        DESENHO_DA_PA.jogado,
        DESCANSO,
        suave((t - arremessoParaCimaParte) / (1 - arremessoParaCimaParte)),
        saida,
      );
  } else if (carga < parteDoMergulho)
    misturarPose(DESCANSO, mergulho, suave(carga / parteDoMergulho), saida);
  else
    misturarPose(
      mergulho,
      erguido,
      suave((carga - parteDoMergulho) / (1 - parteDoMergulho)),
      saida,
    );
}

/** Um quadro do voo do torrão, da lâmina à mochila ou à caçamba. `t` vai de 0 a 1. */
function moverTorrao(
  camera: PerspectiveCamera,
  objeto: Object3D,
  t: number,
  arremessado: boolean,
  cacamba: Vector3,
  tamanho: number,
) {
  camera.updateMatrixWorld();
  camera.localToWorld(from.set(...DESENHO_DA_PA.vooDe));
  if (arremessado) ate.copy(cacamba);
  else {
    const [x = 0, y = 0, z = 0] = SENSACAO.voando.desvioDaMochila;
    camera.localToWorld(ate.set(x, y, z));
  }
  // Para a mochila, cai cada vez mais depressa; para a caçamba, é um arremesso.
  objeto.position.lerpVectors(from, ate, arremessado ? t : t * t);
  const arco = arremessado
    ? DESENHO_DA_PA.arcoDoArremessoEmMetros
    : DESENHO_DA_PA.arcoDoVooEmMetros;
  objeto.position.y += Math.sin(Math.PI * t) * arco;
  objeto.rotation.set(t * DESENHO_DA_PA.rodopioDoVooEmRadianos, 0, t);
  const { escalaDoVoo } = DESENHO_DA_PA;
  const escalaDoFimDoVoo = arremessado ? escalaDoVoo : DESENHO_DA_PA.escalaDoFimDoVoo;
  objeto.scale.setScalar(tamanho * (escalaDoVoo + (escalaDoFimDoVoo - escalaDoVoo) * t));
  limitarPedaco(objeto.position, objeto.scale, objeto.userData.medidaEmMetros as number, camera);
}

export function criarDesenhoDaPa(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  ferramenta: DesenhoDaFerramenta,
) {
  const noAr = criarTorroes(modelos);
  for (const torrao of noAr.values()) {
    torrao.visible = false;
    cena.add(torrao);
  }
  let torrao: Torrao = 'mud';
  let jogado: number = DESENHO_DA_PA.arremessoEmSegundos;
  let voo: number = DESENHO_DA_PA.vooEmSegundos;
  let voou = 1;
  let arremessado = false;
  const cacamba = new Vector3();

  function voar(dtEmSegundos: number): void {
    voo += dtEmSegundos;
    const t = voo / DESENHO_DA_PA.vooEmSegundos;
    for (const [id, objeto] of noAr) objeto.visible = id === torrao && t < 1;
    const objeto = noAr.get(torrao);
    if (!objeto || t >= 1) return;
    moverTorrao(camera, objeto, t, arremessado, cacamba, voou);
  }

  /** O torrão na lâmina: do material mirado, do tamanho da carga. */
  function carregar(estado: EstadoDoJogo): void {
    const { cargaDaPa } = estado.gesto;
    const alvo = estado.alvos[estado.alvoDaMira];
    if (alvo && cargaDaPa > 0) torrao = materialDe(alvo) === 'concrete' ? 'concrete' : 'mud';
    const carregado =
      jogado >= DESENHO_DA_PA.arremessoEmSegundos && cargaDaPa > DESENHO_DA_PA.parteDoMergulho;
    for (const id of TORROES) {
      const objeto = ferramenta.parte(`clod-${id}`);
      if (!objeto) continue;
      objeto.visible = carregado && id === torrao;
      objeto.scale.setScalar(DESENHO_DA_PA.escalaDoTorrao * cargaDaPa);
    }
  }

  return {
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'paJogada') return;
      jogado = 0;
      if (evento.pecas === 0) return;
      voo = 0;
      voou =
        Math.max(0.5, evento.carga) *
        (evento.qualidade === 'good' ? DESENHO_DA_PA.fatorDoTorraoBom : 1);
      arremessado = evento.cacamba !== null;
      if (evento.cacamba)
        cacamba.set(evento.cacamba.x, DESENHO_DA_PA.alturaDoArremessoEmMetros, evento.cacamba.z);
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      jogado += dtEmSegundos;
      voar(dtEmSegundos);
      const desvio = ferramenta.desvioDaMao();
      if (estado.ferramentas.segurado !== 'shovel' || !desvio) return;
      poseDaPa(jogado, estado.gesto.cargaDaPa, desvio);
      carregar(estado);
    },
  };
}
