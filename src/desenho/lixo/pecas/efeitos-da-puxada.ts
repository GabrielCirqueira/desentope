// Tudo que responde a uma puxada: lascas, tremor e peças voando.

import type { PerspectiveCamera, Scene, Vector3 } from 'three';
import { NIVEIS_DA_MANGUEIRA } from '#configuracao/ferramentas/mangueira/niveis-da-mangueira';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { pegarMaterial } from '#configuracao/lixo/materiais';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import { DESENHO_DO_RARO } from '#configuracao/raros/raros';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarEfeitosContinuos } from '#desenho/efeitos/efeito-continuo';
import { criarParticulas } from '#desenho/efeitos/particulas';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarDesenhosDoGesto } from '#desenho/ferramentas/comum/gestos';
import { criarTremorDaCamera } from '#desenho/jogador/tremor-da-camera';
import { criarBatidas, reagirAoGrande } from '#desenho/lixo/pecas/batidas-e-folhas';
import {
  criarEstouros,
  idDoMaterialDe,
  indiceDaAreaDe,
  mirarCor,
  ponto,
  soltarLascas,
} from '#desenho/lixo/pecas/estouros-da-puxada';
import { criarPecasTiradas } from '#desenho/lixo/pecas/pecas-a-caminho';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { nivelDe, noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
import { ehFerramentaDoGolpe } from '#regras/ferramentas/golpe/golpe';
import { pegarPontoDaMira } from '#regras/lixo/alvos/alvo-na-mira';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

type Particulas = ReturnType<typeof criarParticulas>;
type EventoDaPuxada = EventoDoJogo & { type: 'pecaTirada' | 'pecaAtingida' };

/** Onde o jato bate, ou o alvo mirado para as outras. */
function fimDoCorrente(estado: EstadoDoJogo): Vector3 | null {
  const { jato } = estado;
  if (estado.ferramentas.segurado === 'hose')
    return jato.em ? ponto.set(jato.x, jato.y, jato.z) : null;
  return pegarPontoDaMira(estado, ponto) ? ponto : null;
}

const agua = { lequeEmMetros: 0, emVoltaEmMetros: 0 };

/** O que o nível da mangueira mostra: o leque e a roda de respingos. */
function aguaDe(estado: EstadoDoJogo | null): typeof agua {
  const nivel = estado ? nivelDe(estado, 'hose') : 1;
  const { linhaEmMetros, respingoEmMetros, emVoltaEm } = NIVEIS_DA_MANGUEIRA;
  agua.lequeEmMetros = nivel >= NIVEIS_DA_MANGUEIRA.lequeEm ? noNivel(linhaEmMetros, nivel) : 0;
  agua.emVoltaEmMetros = nivel >= emVoltaEm ? noNivel(respingoEmMetros, nivel) : 0;
  return agua;
}

/** O pé de cabra dá um tranco a cada tábua que solta. */
const EMPURROES_DA_ALAVANCA_POR_SEGUNDO = 2;

/** E a batida no que não sai é curta. */
const EMPURROES_SECOS_POR_SEGUNDO = 5;

/** O que se vê a cada puxada: lascas, espuma, peça voando e o tranco da câmera. */
function criarReacaoDaPuxada(
  ferramenta: DesenhoDaFerramenta,
  particulas: Particulas,
  faiscas: Particulas,
  tirado: ReturnType<typeof criarPecasTiradas>,
  tremor: ReturnType<typeof criarTremorDaCamera>,
) {
  /** Esfregando, sai espuma, não pedaços do material da área. */
  function espumaEm(tirado: boolean): void {
    particulas.avisar(ponto, SENSACAO.lavagem.particulasDaEspuma, SENSACAO.lavagem.espuma);
    if (tirado) tremor.empurrar();
  }

  /** As lascas do golpe saem da peça que quebra; aqui, só o que voa. */
  function golpeou(evento: EventoDaPuxada, estado: EstadoDoJogo): void {
    pegarPontoDaMira(estado, ponto);
    if (evento.type !== 'pecaTirada' || evento.paraMochila === false) return;
    const mirado = estado.alvos[estado.alvoDaMira];
    const material = idDoMaterialDe(estado, evento.indiceDaArea, mirado);
    tirado.lancar(estado, indiceDaAreaDe(material), evento.quantidade, ponto);
  }

  function puxado(evento: EventoDaPuxada, estado: EstadoDoJogo): void {
    const { segurado } = estado.ferramentas;
    // O gancho e a pá têm o próprio movimento: a puxada não mexe a mão.
    if (segurado !== 'hook' && segurado !== 'shovel')
      ferramenta.empurrar(pegarNumerosDe(estado).puxadasPorSegundo);
    // A última peça de uma camada já não está mais sob a mira: usa o ponto anterior.
    pegarPontoDaMira(estado, ponto);
    const alvoMirado = estado.alvos[estado.alvoDaMira];
    if (alvoMirado?.tipo === 'dirt') {
      espumaEm(evento.type === 'pecaTirada');
      return;
    }
    const matId = idDoMaterialDe(estado, evento.indiceDaArea, alvoMirado);
    soltarLascas(particulas, faiscas, matId, evento.type === 'pecaAtingida');
    if (evento.type === 'pecaAtingida') return;
    // Grande, sujeira e ralo pagam na hora: nada voa até a mochila.
    if (evento.paraMochila !== false)
      tirado.lancar(estado, indiceDaAreaDe(matId), evento.quantidade, ponto);
    tremor.empurrar();
  }

  const mexerEm = (evento: EventoDaPuxada, estado: EstadoDoJogo): void =>
    (ehFerramentaDoGolpe(estado.ferramentas.segurado) ? golpeou : puxado)(evento, estado);
  return mexerEm;
}

function esvaziarParaOCarrinho(
  tirado: ReturnType<typeof criarPecasTiradas>,
  evento: EventoDoJogo,
  estado: EstadoDoJogo,
): void {
  if (evento.type !== 'mochilaNoCarrinho') return;
  for (const [area, quantidade] of evento.porArea.entries()) {
    if (quantidade <= 0) continue;
    const material = indiceDaAreaDe(idDoMaterialDe(estado, area));
    tirado.paraOCarrinho(estado, material, quantidade);
  }
}

/** O que se vê sem a ferramenta bater: o grande se mexendo e a mochila indo para o carrinho. */
function reagirSemFerramenta(
  evento: EventoDoJogo,
  estado: EstadoDoJogo,
  particulas: Particulas,
  tremor: ReturnType<typeof criarTremorDaCamera>,
  tirado: ReturnType<typeof criarPecasTiradas>,
): void {
  esvaziarParaOCarrinho(tirado, evento, estado);
  reagirAoGrande(evento, estado, particulas, tremor);
}

export function criarEfeitosDaPuxada(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  ferramenta: DesenhoDaFerramenta,
  quantidadeDeAreas: number,
) {
  const particulas = criarParticulas(cena);
  const faiscas = criarParticulas(cena, true);
  const tirado = criarPecasTiradas(cena, camera, modelos, ferramenta, quantidadeDeAreas);
  const tremor = criarTremorDaCamera();
  const batidas = criarBatidas(particulas, tremor, camera);
  const gestos = criarDesenhosDoGesto(
    cena,
    camera,
    modelos,
    ferramenta,
    batidas.aoBater,
    batidas.aoSoltarFolhas,
  );
  const continuo = criarEfeitosContinuos(cena, camera, ferramenta, particulas);
  const estouros = criarEstouros(particulas, faiscas, tremor);
  let mirado: EstadoDoJogo | null = null;
  const mexerEm = criarReacaoDaPuxada(ferramenta, particulas, faiscas, tirado, tremor);

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      gestos.reagir(evento, estado);
      reagirSemFerramenta(evento, estado, particulas, tremor, tirado);
      if (evento.type === 'ferramentaErrada' || evento.type === 'alvoPreso')
        ferramenta.empurrar(EMPURROES_SECOS_POR_SEGUNDO);
      if (evento.type === 'tabuaDaLoja') ferramenta.empurrar(EMPURROES_DA_ALAVANCA_POR_SEGUNDO);
      else if (evento.type === 'monteCaiu')
        estouros.caiuEm(estado, evento.alvo, evento.leva, evento.desabou);
      else if (evento.type === 'trancoDoRalo')
        estouros.respingarRalo(estado, evento.alvo, evento.passo);
      else if (evento.type === 'alvoLimpo') estouros.limpoEm(estado, evento.alvo);
      else if (evento.type === 'pecaTirada' || evento.type === 'pecaAtingida')
        mexerEm(evento, estado);
    },
    /** O objeto grande pousa no caminhão: partículas do material dele. */
    pousar(lugar: Vector3, area: number): void {
      const { particula, brilhos } = pegarMaterial(
        mirado ? idDoMaterialDe(mirado, area) : AREAS[area]?.id,
      );
      (brilhos ? faiscas : particulas).avisar(lugar, SENSACAO.big.particulasDoPouso, particula);
    },
    /** Faíscas douradas, quando um raro é pego. */
    estouro: (lugar: Vector3): void =>
      faiscas.avisar(lugar, DESENHO_DO_RARO.faiscas, DESENHO_DO_RARO.faisca),
    /** A cada quadro, para o jato e a sucção seguirem a mira. */
    seguir(estado: EstadoDoJogo): void {
      mirado = estado;
    },
    atualizar(dtEmSegundos: number): void {
      const alvo = mirado && !mirado.terminado ? fimDoCorrente(mirado) : null;
      continuo.atualizar(dtEmSegundos, alvo, mirarCor(mirado), aguaDe(mirado));
      estouros.atualizar(dtEmSegundos);
      particulas.atualizar(dtEmSegundos);
      faiscas.atualizar(dtEmSegundos);
      tirado.atualizar(dtEmSegundos);
      if (mirado) gestos.atualizar(mirado, dtEmSegundos);
    },
    tremer: (dtEmSegundos: number) => tremor.aplicar(camera, dtEmSegundos),
    definirEscalaDoTremor: tremor.definirEscala,
  };
}
