// A ferramenta de chão: cabeça no chão, cabo até o canto inferior direito da tela e respingos.

import { Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { DESENHO_DA_FERRAMENTA_DO_CHAO as VIEW } from '#configuracao/lixo/sensacao-da-puxada';
import {
  FERRAMENTA_DO_CHAO,
  FERRAMENTAS_DO_CHAO,
  type TipoDaFerramentaDoChao,
} from '#configuracao/lodo/escovoes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { estaAlavancando } from '#desenho/ferramentas/comum/modelo-na-mao';
import { criarAtrasoDaFerramenta } from '#desenho/ferramentas/comum/peso-da-ferramenta';
import { type CabecaDoChao, criarCabecasDoChao } from '#desenho/lodo/cabeca-do-escovao';
import { caberNaTela, criarRecuo } from '#desenho/lodo/cabeca-na-tela';
import { criarEspumaDaBorda } from '#desenho/lodo/espuma-da-borda';
import { criarRespingos } from '#desenho/lodo/respingos';
import { type Borracha, criarRoloDeLodo } from '#desenho/lodo/rolo-de-lodo';
import { criarPronto, criarTroca } from '#desenho/lodo/troca-do-escovao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ehPlantio } from '#regras/reabertura/consertos';

const PARA_CIMA = new Vector3(0, 1, 0);
const pegada = new Vector3();
const encaixe = new Vector3();
const aoLongo = new Vector3();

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

/** Reaproveitada a cada quadro. */
const borracha: Borracha = { cabeca: new Object3D(), larguraEmMetros: 0, frenteEmMetros: 0 };

/** A borracha do tamanho em que aparece agora, já encolhida para caber na tela. */
function medirBorracha({ cabeca, caixa, larguraDoModeloEmMetros }: CabecaDoChao): Borracha {
  borracha.cabeca = cabeca;
  borracha.larguraEmMetros = larguraDoModeloEmMetros * cabeca.scale.x;
  borracha.frenteEmMetros = -caixa.min.z * cabeca.scale.z;
  return borracha;
}

export function criarDesenhoDaFerramentaDoChao(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  leve: boolean,
) {
  const cabecas = criarCabecasDoChao(cena, modelos);
  const espuma = criarEspumaDaBorda(cena);
  const rolo = criarRoloDeLodo(cena, modelos, leve);
  const respingos = criarRespingos(cena);
  const troca = criarTroca();
  const lugar = criarAtrasoDaFerramenta();
  const recuar = criarRecuo();
  let elevacao = 1;
  let mostrado = true;
  const partePronta = criarPronto();

  return {
    definirEscalaDoTremor: lugar.definirEscalaDoTremor,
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
      respingos.atualizar(dtEmSegundos);
      const pose = troca(
        Math.min(FERRAMENTAS_DO_CHAO.length - 1, estado.niveis.size),
        dtEmSegundos,
      );
      const parte = cabecas.get(pose.tipo);
      if (pronto <= 0 || !mostrado || !parte) {
        rolo.atualizar(estado, null, dtEmSegundos);
        return;
      }
      const { cabeca, cabo, caixa, larguraDoModeloEmMetros } = parte;
      cabeca.visible = true;
      if (cabo) cabo.visible = true;
      // Parada, a cabeça levanta um pouco; apertou, encosta no mesmo quadro.
      elevacao = ferramenta.limpando
        ? 0
        : Math.min(1, elevacao + dtEmSegundos * VIEW.elevacaoPorSegundo);
      lugar.colocar(cabeca, estado, pose.rodopio, dtEmSegundos);
      recuar(cabeca, estado, -caixa.min.z, pose.larguraEmMetros, dtEmSegundos);
      forma(cabeca, pose, larguraDoModeloEmMetros);
      cabeca.position.y = ferramenta.y + pairar(pose.tipo, elevacao);
      if (pose.escala === 1 && pose.rodopio === 0) caberNaTela(cabeca, caixa, camera);
      rolo.atualizar(estado, medirBorracha(parte), dtEmSegundos);
      if (pronto < 1) guardar(cabeca, estado, pronto);
      mirarCabo(parte, camera);
      parte.definirNivel(estado.niveis.size + 1);
      espuma.atualizar(estado, dtEmSegundos);
      respingos.espirrar(estado, pose.larguraEmMetros, dtEmSegundos);
    },
  };
}
