// O machado e a marreta: o golpe na mão e a peça que racha, tomba e quebra na frente do monte.
import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import type { DesvioDaPose } from '#configuracao/ferramentas/pa/pa-na-tela';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { DesvioDaMao } from '#desenho/ferramentas/comum/comportamento';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarQuebravel, type Quebravel } from '#desenho/ferramentas/golpe/peca-que-quebra';
import { misturarPose } from '#desenho/ferramentas/pa/pa';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { materialDe, tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { ehFerramentaDoGolpe, type FerramentaDoGolpe } from '#regras/ferramentas/golpe/golpe';
import { type Alvo, ehDesabou } from '#regras/lixo/alvos/alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

type IdDaPeca = keyof typeof DESENHO_DO_GOLPE.pecas;
const IDS_DA_PECA = Object.keys(DESENHO_DO_GOLPE.pecas) as IdDaPeca[];
const DESCANSO: DesvioDaPose = { mover: [0, 0, 0], inclinacao: [0, 0, 0] };
const emDirecao = new Vector3();

const suave = (t: number): number => t * t * (3 - 2 * t);

/** Machado: sobe devagar, desce rápido até encostar e volta. */
function machadoDaPose(segundos: number, paraFora: DesvioDaMao): void {
  const { erguido, batido } = DESENHO_DO_GOLPE.poses.axe;
  const t = Math.max(0, segundos) / GESTOS.axe.golpeEmSegundos;
  const { parteDaSubida } = DESENHO_DO_GOLPE;
  const { parteDaBatida } = GESTOS.axe;
  if (t < parteDaSubida) misturarPose(DESCANSO, erguido, suave(t / parteDaSubida), paraFora);
  else if (t < parteDaBatida) {
    const queda = (t - parteDaSubida) / (parteDaBatida - parteDaSubida);
    misturarPose(erguido, batido, queda * queda, paraFora);
  } else misturarPose(batido, DESCANSO, suave((t - parteDaBatida) / (1 - parteDaBatida)), paraFora);
}

function marretaDaPose(
  elevacao: number,
  queda: number,
  recuperacao: number,
  paraFora: DesvioDaMao,
): void {
  const { erguido, batido } = DESENHO_DO_GOLPE.poses.sledgehammer;
  if (queda >= 0) {
    const t = Math.min(1, queda / GESTOS.sledgehammer.quedaEmSegundos);
    misturarPose(erguido, batido, t * t, paraFora);
  } else if (elevacao > 0) misturarPose(DESCANSO, erguido, suave(elevacao), paraFora);
  else
    misturarPose(
      batido,
      DESCANSO,
      suave(Math.min(1, recuperacao / DESENHO_DO_GOLPE.recuperacaoEmSegundos)),
      paraFora,
    );
}

/** A peça que se vê quebrar neste alvo, ou nula. */
function pecaDe(estado: EstadoDoJogo, alvo: Alvo | undefined): IdDaPeca | null {
  if (alvo?.tipo !== 'pile' || alvo.pecasRestantes === 0 || ehDesabou(alvo)) return null;
  if (
    !ehFerramentaDoGolpe(estado.ferramentas.segurado) ||
    !tiraDaFerramenta(estado.ferramentas.segurado, alvo)
  )
    return null;
  const material = materialDe(alvo);
  return material === 'wood' || material === 'concrete' ? material : null;
}

/** Quanto da peça da vez já cedeu, de 0 a 1. */
function progressoDe(estado: EstadoDoJogo, alvo: Alvo): number {
  const resistencia =
    (dadosDe(estado).areas[alvo.area]?.resistencia ?? 1) * REGRAS_DO_ALVO.pile.fatorDaResistencia;
  return Math.min(1, alvo.dano / resistencia);
}

/** As duas peças prontas, escondidas, e a que está caindo em pedaços. */
function criarPecas(cena: Scene, camera: PerspectiveCamera, modelos: AcervoDeModelos) {
  const pecas = new Map<IdDaPeca, Quebravel>();
  for (const id of IDS_DA_PECA) {
    const ficha = DESENHO_DO_GOLPE.pecas[id];
    const peca = criarQuebravel(modelos.pegarModelo(ficha.model), ficha);
    peca.inteiro.visible = false;
    peca.destrocos.visible = false;
    peca.inteiro.rotation.order = 'YXZ';
    cena.add(peca.inteiro, peca.destrocos);
    pecas.set(id, peca);
  }
  const impacto = new Vector3();
  let quebrado: Quebravel | null = null;
  let quebradoEmSegundos = 0;
  let crescido = 0;
  let inclinacao = 0;

  /** A peça fica entre a pessoa e o monte, de frente para ela. */
  function ficar(estado: EstadoDoJogo, alvo: Alvo, id: IdDaPeca, dtEmSegundos: number): void {
    const peca = pecas.get(id);
    if (!peca) return;
    emDirecao.set(camera.position.x - alvo.x, 0, camera.position.z - alvo.z);
    const longe = emDirecao.length();
    emDirecao.normalize();
    const alcance = Math.min(
      RAIO_DO_ALVO_EM_METROS.pile * DESENHO_DO_GOLPE.parteDaFrente,
      longe / 2,
    );
    const x = alvo.x + emDirecao.x * alcance;
    const z = alvo.z + emDirecao.z * alcance;
    const terreno = dadosDe(estado).terreno.alturaEm(x, z) ?? alvo.y;
    const agua = pegarAguaDaPracaEmMetros(estado) - DESENHO_DO_GOLPE.metrosParaAfundar;
    const progresso = progressoDe(estado, alvo);
    const desejado = id === 'wood' ? progresso * DESENHO_DO_GOLPE.inclinacaoMaximaEmRadianos : 0;
    inclinacao +=
      (desejado - inclinacao) *
      (1 - Math.exp(-dtEmSegundos / DESENHO_DO_GOLPE.inclinacaoEmSegundos));
    crescido = Math.min(1, crescido + dtEmSegundos / DESENHO_DO_GOLPE.crescimentoEmSegundos);
    peca.inteiro.position.set(x, Math.max(terreno, agua), z);
    peca.inteiro.rotation.set(0, Math.atan2(emDirecao.x, emDirecao.z), inclinacao);
    peca.inteiro.scale.setScalar(suave(crescido));
    peca.definirRachaduras(progresso);
    impacto.copy(peca.inteiro.position);
    impacto.y += DESENHO_DO_GOLPE.pecas[id].batidaEmMetros;
  }

  function zerar(): void {
    crescido = 0;
    inclinacao = 0;
  }

  return {
    impacto,
    /** Mudou de alvo: a peça nova cresce do zero. */
    zerar,
    mostrar(estado: EstadoDoJogo, alvo: Alvo | undefined, dtEmSegundos: number): void {
      const mostrado = pecaDe(estado, alvo);
      for (const [id, peca] of pecas) peca.inteiro.visible = id === mostrado;
      if (mostrado && alvo) ficar(estado, alvo, mostrado, dtEmSegundos);
    },
    quebrarAgora(id: IdDaPeca): void {
      const peca = pecas.get(id);
      if (!peca) return;
      if (quebrado) quebrado.destrocos.visible = false;
      quebrado = peca;
      quebradoEmSegundos = 0;
      peca.destrocos.position.copy(peca.inteiro.position);
      peca.destrocos.rotation.set(0, peca.inteiro.rotation.y, 0);
      peca.destrocos.visible = true;
      zerar();
    },
    cair(dtEmSegundos: number): void {
      if (!quebrado) return;
      quebradoEmSegundos += dtEmSegundos;
      quebrado.cair(quebradoEmSegundos);
      if (quebradoEmSegundos < DESENHO_DO_GOLPE.quebraEmSegundos) return;
      quebrado.destrocos.visible = false;
      quebrado = null;
    },
  };
}

export function criarDesenhoDoGolpe(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  ferramenta: DesenhoDaFerramenta,
  /** Lascas e tremor, no ponto da batida. */
  aoBatida: (ferramenta: FerramentaDoGolpe, lugar: Vector3) => void,
) {
  const pecas = criarPecas(cena, camera, modelos);
  let recuperacao: number = DESENHO_DO_GOLPE.recuperacaoEmSegundos;
  let alvoMostrado = -1;

  function pose(estado: EstadoDoJogo): void {
    const desvio = ferramenta.desvioDaMao();
    const { swing: golpe } = estado.gesto;
    if (!desvio) return;
    if (estado.ferramentas.segurado === 'axe') machadoDaPose(golpe.machadadaEmSegundos, desvio);
    if (estado.ferramentas.segurado === 'sledgehammer')
      marretaDaPose(golpe.elevacao, golpe.quedaEmSegundos, recuperacao, desvio);
  }

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'golpeAcertou') return;
      recuperacao = 0;
      const alvo = estado.alvos[evento.alvo];
      const id = alvo ? materialDe(alvo) : null;
      if ((id !== 'wood' && id !== 'concrete') || alvoMostrado !== evento.alvo) return;
      aoBatida(evento.ferramenta, pecas.impacto);
      if (evento.pecas > 0) pecas.quebrarAgora(id);
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      recuperacao += dtEmSegundos;
      pose(estado);
      if (estado.alvoDaMira !== alvoMostrado) {
        alvoMostrado = estado.alvoDaMira;
        pecas.zerar();
      }
      pecas.mostrar(estado, estado.alvos[estado.alvoDaMira], dtEmSegundos);
      pecas.cair(dtEmSegundos);
    },
  };
}
