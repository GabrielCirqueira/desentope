// A ferramenta de chão: cabeça no chão, cabo até o canto inferior direito da tela e respingos.

import { type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { DESENHO_DA_FERRAMENTA } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { DESENHO_DA_FERRAMENTA_DO_CHAO as VIEW } from '#configuracao/lixo/sensacao-da-puxada';
import {
  FERRAMENTA_DO_CHAO,
  FERRAMENTAS_DO_CHAO,
  type TipoDaFerramentaDoChao,
} from '#configuracao/lodo/escovoes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarGotas } from '#desenho/efeitos/gotas';
import { estaAlavancando } from '#desenho/ferramentas/comum/modelo-na-mao';
import { criarAtrasoDaFerramenta } from '#desenho/ferramentas/comum/peso-da-ferramenta';
import { type CabecaDoChao, criarCabecasDoChao } from '#desenho/lodo/cabeca-do-escovao';
import { criarEspumaDaBorda } from '#desenho/lodo/espuma-da-borda';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ehPlantio } from '#regras/reabertura/consertos';

const PARA_CIMA = new Vector3(0, 1, 0);
const pegada = new Vector3();
const encaixe = new Vector3();
const aoLongo = new Vector3();

/** A largura nova chega depressa, mas não de um quadro para o outro. */
function suavizarLargura(largura: number, desejado: number, dtEmSegundos: number): number {
  if (largura === 0) return desejado;
  return (
    largura +
    (desejado - largura) * Math.min(1, dtEmSegundos / VIEW.suavizarDoCrescimentoEmSegundos)
  );
}

/** Que ferramenta se vê, com que tamanho: na troca, a velha encolhe e a nova entra girando. */
function criarTroca() {
  let atual: TipoDaFerramentaDoChao | null = null;
  let saindo: TipoDaFerramentaDoChao | null = null;
  let restante = 0;
  let largura = 0;
  const pose = {
    tipo: 'brush' as TipoDaFerramentaDoChao,
    larguraEmMetros: 1,
    escala: 1,
    rodopio: 0,
  };
  return (nivel: number, dtEmSegundos: number) => {
    const agora = FERRAMENTAS_DO_CHAO[nivel] ?? { tipo: 'brush' as const, larguraEmMetros: 1 };
    if (agora.tipo !== atual) {
      saindo = atual;
      atual = agora.tipo;
      restante = saindo ? VIEW.encolhimentoEmSegundos + VIEW.rodopioEmSegundos : 0;
    }
    restante = Math.max(0, restante - dtEmSegundos);
    const encolhendo = restante > VIEW.rodopioEmSegundos && saindo !== null;
    largura = suavizarLargura(largura, agora.larguraEmMetros, dtEmSegundos);
    pose.tipo = encolhendo && saindo ? saindo : agora.tipo;
    pose.larguraEmMetros = largura;
    pose.escala = encolhendo
      ? (restante - VIEW.rodopioEmSegundos) / VIEW.encolhimentoEmSegundos
      : 1;
    pose.rodopio = encolhendo ? 0 : (restante / VIEW.rodopioEmSegundos) * Math.PI * 2;
    return pose;
  };
}

/** O cabo sai do encaixe da cabeça e estica até a mão. */
function mirarCabo(parte: CabecaDoChao, camera: PerspectiveCamera): void {
  const { cabeca, cabo } = parte;
  if (!cabo) return;
  camera.updateMatrixWorld();
  pegada.set(VIEW.pegada.x, VIEW.pegada.y, VIEW.pegada.z).applyMatrix4(camera.matrixWorld);
  cabeca.updateMatrixWorld();
  encaixe.copy(parte.encaixe).applyMatrix4(cabeca.matrixWorld);
  cabo.position.copy(encaixe);
  cabo.scale.set(1, encaixe.distanceTo(pegada), 1);
  cabo.quaternion.setFromUnitVectors(PARA_CIMA, aoLongo.copy(pegada).sub(encaixe).normalize());
}

/**
 * O quanto o Escovão está na mão, de 0 a 1. Ele desce na primeira metade da troca; entrando, espera
 * a outra ferramenta descer e sobe na segunda.
 */
function criarPronto() {
  const meio = DESENHO_DA_FERRAMENTA.trocaEmSegundos / 2;
  let segundos = 0;
  return (segurado: boolean, dtEmSegundos: number): number => {
    if (segurado) segundos = Math.min(2 * meio, Math.max(0, segundos) + dtEmSegundos);
    else segundos = Math.max(0, Math.min(2 * meio, segundos) - dtEmSegundos);
    return Math.max(0, segundos - meio) / meio;
  };
}

type Pose = ReturnType<ReturnType<typeof criarTroca>>;

/** Alargada só na largura; a gigante, também mais baixa, para não cobrir a mira. */
function forma(cabeca: Object3D, pose: Pose, larguraDoModeloEmMetros: number): void {
  const alto = pose.tipo === 'machine' ? FERRAMENTA_DO_CHAO.gigante.parteDaAltura : 1;
  const largo = pose.larguraEmMetros / larguraDoModeloEmMetros;
  cabeca.scale.set(largo * pose.escala, alto * pose.escala, pose.escala);
}

/** A altura da cabeça sobre o chão; `lift` é o quanto está levantada, de 0 a 1. */
const pairar = (tipo: TipoDaFerramentaDoChao, elevacao: number): number =>
  VIEW.flutuacaoEmMetros +
  elevacao *
    (tipo === 'machine' ? FERRAMENTA_DO_CHAO.gigante.elevacaoEmMetros : VIEW.elevacaoEmMetros);

/** No meio da troca, a cabeça está entre o lugar dela e os pés da pessoa. */
function guardar(cabeca: Object3D, { jogador }: EstadoDoJogo, pronto: number): void {
  const parte = VIEW.parteGuardada + (1 - VIEW.parteGuardada) * pronto;
  cabeca.position.x = jogador.x + (cabeca.position.x - jogador.x) * parte;
  cabeca.position.z = jogador.z + (cabeca.position.z - jogador.z) * parte;
  cabeca.position.y -= VIEW.guardadoEmMetros * (1 - pronto);
}

function esconderTudo(cabecas: ReturnType<typeof criarCabecasDoChao>): void {
  for (const { cabeca, cabo } of cabecas.values()) {
    cabeca.visible = false;
    if (cabo) cabo.visible = false;
  }
}

export function criarDesenhoDaFerramentaDoChao(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
) {
  const cabecas = criarCabecasDoChao(cena, modelos);
  const gotas = criarGotas(cena);
  const espuma = criarEspumaDaBorda(cena);
  const troca = criarTroca();
  const lugar = criarAtrasoDaFerramenta();
  let elevacao = 1;
  let mostrado = true;
  const partePronta = criarPronto();

  return {
    definirVisivel(visivel: boolean): void {
      mostrado = visivel;
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      const ferramenta = estado.ferramentaDoChao;
      // Abrindo uma loja, as mãos estão no pé de cabra.
      const segurado =
        ferramenta.equipado &&
        !estaAlavancando(estado) &&
        !ehPlantio(estado) &&
        !estado.brinquedos.passeio;
      const pronto = partePronta(segurado, dtEmSegundos);
      esconderTudo(cabecas);
      espuma.esconder();
      gotas.atualizar(dtEmSegundos);
      const pose = troca(
        Math.min(FERRAMENTAS_DO_CHAO.length - 1, estado.niveis.size),
        dtEmSegundos,
      );
      const parte = cabecas.get(pose.tipo);
      if (pronto <= 0 || !mostrado || !parte) return;
      const { cabeca, cabo, larguraDoModeloEmMetros } = parte;
      cabeca.visible = true;
      if (cabo) cabo.visible = true;
      // Parada, a cabeça levanta um pouco; apertou, encosta no mesmo quadro.
      elevacao = ferramenta.limpando
        ? 0
        : Math.min(1, elevacao + dtEmSegundos * VIEW.elevacaoPorSegundo);
      lugar(cabeca, estado, pose.rodopio, dtEmSegundos);
      forma(cabeca, pose, larguraDoModeloEmMetros);
      cabeca.position.y = ferramenta.y + pairar(pose.tipo, elevacao);
      if (pronto < 1) guardar(cabeca, estado, pronto);
      mirarCabo(parte, camera);
      parte.definirNivel(estado.niveis.size + 1);
      espuma.atualizar(estado, dtEmSegundos);
      if (ferramenta.tirado <= 0) return;
      for (let i = 0; i < VIEW.gotasPorQuadro; i++) {
        gotas.avisar(
          ferramenta.x,
          ferramenta.y,
          ferramenta.z,
          pose.larguraEmMetros,
          estado.jogador.giro,
        );
      }
    },
  };
}
