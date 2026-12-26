// Tudo que responde a uma puxada: lascas, tremor e peças voando.
import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { MARCOS } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { pegarMaterial } from '#configuracao/lixo/materiais';
import { type IdDoMaterial, MATERIAIS } from '#configuracao/lixo/resistencia';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import { DESENHO_DO_RARO } from '#configuracao/raros/raros';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarEfeitosContinuos } from '#desenho/efeitos/efeito-continuo';
import { criarParticulas, type Particulas } from '#desenho/efeitos/particulas';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarDesenhosDoGesto } from '#desenho/ferramentas/comum/gestos';
import { criarTremorDaCamera } from '#desenho/jogador/tremor-da-camera';
import { criarPecasTiradas } from '#desenho/lixo/pecas/pecas-a-caminho';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { nivelDe, noNivel } from '#regras/ferramentas/comum/marcos-de-nivel';
import { ehFerramentaDoGolpe } from '#regras/ferramentas/golpe/golpe';
import { pegarPontoDaMira } from '#regras/lixo/alvos/alvo-na-mira';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

type EventoDaPuxada = EventoDoJogo & { type: 'pecaTirada' | 'pecaAtingida' };

const ponto = new Vector3();
/** O estouro sai da altura do meio do monte. */
const ALTURA_DO_ESTOURO_EM_METROS = 0.5;

/** Material real do alvo ou da área na região atual, convertido para o índice de `LAYERS`. */
function idDoMaterialDe(estado: EstadoDoJogo, area: number, alvo?: Alvo): IdDoMaterial {
  return alvo?.material ?? dadosDe(estado).areas[area]?.id ?? AREAS[area]?.id ?? 'leaves';
}

const indiceDaAreaDe = (id: IdDoMaterial): number =>
  Math.max(
    0,
    MATERIAIS.findIndex((area) => area.id === id),
  );

function mirarCor(estado: EstadoDoJogo | null): number {
  const matId = estado
    ? idDoMaterialDe(estado, estado.indiceDaArea, estado.alvos[estado.alvoDaMira])
    : MATERIAIS[0]?.id;
  return pegarMaterial(matId).particula.cor;
}

/** Os estouros de alvo: acabou, ou uma leva do monte caiu. */
function criarEstouros(
  particulas: Particulas,
  faiscas: Particulas,
  tremor: ReturnType<typeof criarTremorDaCamera>,
) {
  /** O monte que acaba estoura (partículas do material e um tranco); a sujeira solta um brilho. */
  function limpoEm(estado: EstadoDoJogo, indice: number): void {
    const alvo = estado.alvos[indice];
    if (alvo?.tipo === 'pile') {
      const { particula, brilhos } = pegarMaterial(idDoMaterialDe(estado, alvo.area, alvo));
      ponto.set(alvo.x, alvo.y + ALTURA_DO_ESTOURO_EM_METROS, alvo.z);
      (brilhos ? faiscas : particulas).avisar(ponto, SENSACAO.pile.particulasDoEstouro, particula);
      tremor.empurrar();
    } else if (alvo?.tipo === 'drain') {
      ponto.set(alvo.x, alvo.y + SENSACAO.drain.alturaDoEstouroEmMetros, alvo.z);
      particulas.avisar(ponto, SENSACAO.drain.particulasDoEstouro, SENSACAO.lavagem.espuma);
      tremor.empurrar();
    } else if (alvo?.tipo === 'dirt') {
      ponto.set(alvo.x, alvo.y + SENSACAO.lavagem.alturaDoBrilhoEmMetros, alvo.z);
      faiscas.avisar(ponto, SENSACAO.lavagem.particulasDoBrilho, SENSACAO.lavagem.brilho);
    }
  }

  /** Uma leva do monte caindo; no desabamento, o dobro. */
  function caiuEm(estado: EstadoDoJogo, indice: number, desabou: boolean): void {
    const alvo = estado.alvos[indice];
    if (!alvo) return;
    const { particula, brilhos } = pegarMaterial(idDoMaterialDe(estado, alvo.area, alvo));
    ponto.set(alvo.x, alvo.y + ALTURA_DO_ESTOURO_EM_METROS, alvo.z);
    const quantia = desabou ? SENSACAO.pile.particulasDoEstouro : SENSACAO.pile.particulasDaQueda;
    (brilhos ? faiscas : particulas).avisar(ponto, quantia, particula);
    tremor.empurrar();
  }

  return { limpoEm, caiuEm };
}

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
  const { linhaEmMetros, respingoEmMetros, emVoltaEm } = MARCOS.hose;
  agua.lequeEmMetros = nivel >= MARCOS.hose.lequeEm ? noNivel(linhaEmMetros, nivel) : 0;
  agua.emVoltaEmMetros = nivel >= emVoltaEm ? noNivel(respingoEmMetros, nivel) : 0;
  return agua;
}

/** Tudo que responde a uma puxada na tela. Começa no mesmo quadro do evento. */
/** O pé de cabra dá um tranco a cada tábua que solta. */
const EMPURROES_DA_ALAVANCA_POR_SEGUNDO = 2;
/** E a batida no que não sai é curta. */
const EMPURROES_SECOS_POR_SEGUNDO = 5;

/** Pedaços do material da área; do que brilha, saem faíscas. */
function soltarLascas(
  particulas: Particulas,
  faiscas: Particulas,
  material: Parameters<typeof pegarMaterial>[0],
  soBateu: boolean,
): void {
  const { particula, brilhos, parteDaParticula = 1 } = pegarMaterial(material);
  const base = soBateu ? SENSACAO.particulas.porBatida : SENSACAO.particulas.porPuxada;
  (brilhos ? faiscas : particulas).avisar(ponto, Math.ceil(base * parteDaParticula), particula);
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
  const gestos = criarDesenhosDoGesto(cena, camera, modelos, ferramenta, (tipo, lugar) => {
    const { particula } = pegarMaterial(tipo === 'axe' ? 'wood' : 'concrete');
    particulas.avisar(lugar, DESENHO_DO_GOLPE.lascas, particula);
    tremor.empurrar(DESENHO_DO_GOLPE.tremor[tipo]);
  });
  const continuo = criarEfeitosContinuos(cena, camera, ferramenta, particulas);
  const { limpoEm, caiuEm } = criarEstouros(particulas, faiscas, tremor);
  let mirado: EstadoDoJogo | null = null;

  /** Esfregando, sai espuma, não pedaços do material da área. */
  function espumaEm(tirado: boolean): void {
    particulas.avisar(ponto, SENSACAO.lavagem.particulasDaEspuma, SENSACAO.lavagem.espuma);
    if (tirado) tremor.empurrar();
  }

  /** As lascas do golpe saem da peça que quebra (render/swing-view); aqui, só o que voa. */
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

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      gestos.reagir(evento, estado);
      // Batida seca: a ferramenta bate e nada sai.
      if (evento.type === 'ferramentaErrada' || evento.type === 'alvoPreso')
        ferramenta.empurrar(EMPURROES_SECOS_POR_SEGUNDO);
      if (evento.type === 'grandeSolto') tremor.empurrar(SENSACAO.big.tremorDaSoltura);
      if (evento.type === 'tabuaDaLoja') ferramenta.empurrar(EMPURROES_DA_ALAVANCA_POR_SEGUNDO);
      else if (evento.type === 'monteCaiu') caiuEm(estado, evento.alvo, evento.desabou);
      else if (evento.type === 'alvoLimpo') limpoEm(estado, evento.alvo);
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
      particulas.atualizar(dtEmSegundos);
      faiscas.atualizar(dtEmSegundos);
      tirado.atualizar(dtEmSegundos);
      if (mirado) gestos.atualizar(mirado, dtEmSegundos);
    },
    tremer: (dtEmSegundos: number) => tremor.aplicar(camera, dtEmSegundos),
    definirEscalaDoTremor: tremor.definirEscala,
  };
}
