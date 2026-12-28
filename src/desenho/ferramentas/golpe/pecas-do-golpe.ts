// O monte de madeira ou concreto que racha a cada golpe.
import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarQuebravel, type Quebravel } from '#desenho/ferramentas/golpe/peca-que-quebra';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { materialDe, tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { ehFerramentaDoGolpe } from '#regras/ferramentas/golpe/golpe';
import { type Alvo, ehDesabou } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const emDirecao = new Vector3();
const lugar = new Vector3();

const suave = (t: number): number => t * t * (3 - 2 * t);

type IdDaPeca = keyof typeof DESENHO_DO_GOLPE.pecas;

const IDS_DA_PECA = Object.keys(DESENHO_DO_GOLPE.pecas) as IdDaPeca[];

/** A peça que se vê quebrar neste alvo, ou nula. */
function pecaDe(estado: EstadoDoJogo, alvo: Alvo | undefined): IdDaPeca | null {
  if (alvo?.tipo !== 'pile' || alvo.pecasRestantes === 0 || ehDesabou(alvo)) return null;
  if (
    !ehFerramentaDoGolpe(estado.ferramentas.segurado) ||
    !tiraDaFerramenta(estado, estado.ferramentas.segurado, alvo)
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

/** As peças de cada material, prontas e escondidas. */
function montarPecas(cena: Scene, modelos: AcervoDeModelos) {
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
  return pecas;
}

/** Entre a pessoa e o monte, virado para ela. `emDirecao` fica apontando para a pessoa. */
function acharLugar(estado: EstadoDoJogo, alvo: Alvo, camera: PerspectiveCamera) {
  emDirecao.set(camera.position.x - alvo.x, 0, camera.position.z - alvo.z);
  const longe = emDirecao.length();
  emDirecao.normalize();
  const alcance = Math.min(RAIO_DO_ALVO_EM_METROS.pile * DESENHO_DO_GOLPE.parteDaFrente, longe / 2);
  const x = alvo.x + emDirecao.x * alcance;
  const z = alvo.z + emDirecao.z * alcance;
  const terreno = dadosDe(estado).terreno.alturaEm(x, z) ?? alvo.y;
  const agua = pegarAguaDaPracaEmMetros(estado) - DESENHO_DO_GOLPE.metrosParaAfundar;
  return lugar.set(x, Math.max(terreno, agua), z);
}

/** As duas peças prontas, escondidas, e a que está caindo em pedaços. */
export function criarPecas(cena: Scene, camera: PerspectiveCamera, modelos: AcervoDeModelos) {
  const pecas = montarPecas(cena, modelos);
  const impacto = new Vector3();
  let quebrado: Quebravel | null = null;
  let quebradoEmSegundos = 0;
  let crescido = 0;
  let inclinacao = 0;

  /** A peça fica entre a pessoa e o monte, de frente para ela. */
  function ficar(estado: EstadoDoJogo, alvo: Alvo, id: IdDaPeca, dtEmSegundos: number): void {
    const peca = pecas.get(id);
    if (!peca) return;
    acharLugar(estado, alvo, camera);
    const progresso = progressoDe(estado, alvo);
    const desejado = id === 'wood' ? progresso * DESENHO_DO_GOLPE.inclinacaoMaximaEmRadianos : 0;
    inclinacao +=
      (desejado - inclinacao) *
      (1 - Math.exp(-dtEmSegundos / DESENHO_DO_GOLPE.inclinacaoEmSegundos));
    crescido = Math.min(1, crescido + dtEmSegundos / DESENHO_DO_GOLPE.crescimentoEmSegundos);
    peca.inteiro.position.copy(lugar);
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
      peca.destrocos.updateMatrixWorld();
      zerar();
    },
    cair(dtEmSegundos: number): void {
      if (!quebrado) return;
      quebradoEmSegundos += dtEmSegundos;
      quebrado.cair(quebradoEmSegundos, camera);
      if (quebradoEmSegundos < DESENHO_DO_GOLPE.quebraEmSegundos) return;
      quebrado.destrocos.visible = false;
      quebrado = null;
    },
  };
}
