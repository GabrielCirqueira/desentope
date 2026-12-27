// As reservas de modelos usadas pelos alvos.
import { type Material, Mesh, type Object3D, type Scene, ShaderMaterial } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import {
  AREAS_DA_FEIRA,
  MODELOS_DO_MONTE_DA_FEIRA,
  MODELOS_DO_SOLTO_DA_FEIRA,
} from '#configuracao/feira/areas-da-feira';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import {
  MODELO_DO_RALO,
  MODELOS_DA_SUJEIRA,
  MODELOS_DO_GRANDE,
  MODELOS_DO_GRANDE_DA_FEIRA,
  MODELOS_DO_GRANDE_DO_PARQUE,
  MODELOS_DO_MONTE,
  MODELOS_DO_SOLTO,
} from '#configuracao/lixo/espalhamento';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import {
  criarReservaDaInstancia,
  type ReservaDaInstancia,
} from '#desenho/cena/instancias/reserva-de-instancias';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { definirMancha, ehPintura } from '#desenho/lodo/manchas/mancha';
import { criarPinturaDoPiso } from '#desenho/lodo/manchas/pintura-no-piso';

/** Os tipos que têm versão normal e leve. Sujeira e ralo ficam sempre na versão do nível. */
const TIPOS_DO_LOD: readonly TipoDoAlvo[] = ['loose', 'pile', 'big'];
export interface Reservas {
  longe: ReservaDaInstancia;
  /** Só onde há versão normal e o nível pede. */
  perto: ReservaDaInstancia | null;
}

/** Quantos alvos de cada tipo há na partida: o teto de qualquer modelo daquele tipo. */
const total = (
  chave: 'quantidadeDeSoltos' | 'montes' | 'quantidadeDeGrandes' | 'quantidadeDeSujeiras',
): number =>
  Math.max(
    AREAS.reduce((soma, area) => soma + area[chave], 0),
    AREAS_DA_FEIRA.reduce((soma, area) => soma + area[chave], 0),
  );

const TOTAIS_DO_TIPO: Record<TipoDoAlvo, number> = {
  loose: total('quantidadeDeSoltos'),
  pile: total('montes'),
  big: total('quantidadeDeGrandes'),
  dirt: total('quantidadeDeSujeiras'),
  drain: Math.max(AREAS.length, AREAS_DA_FEIRA.length),
};

/** Cada modelo que algum alvo pode usar, com o tipo dele. */
function modelosPorTipo(): Array<[TipoDoAlvo, NomeDoModelo]> {
  const listas: Array<[TipoDoAlvo, readonly (readonly NomeDoModelo[])[]]> = [
    ['loose', [...MODELOS_DO_SOLTO, ...MODELOS_DO_SOLTO_DA_FEIRA]],
    ['pile', [...MODELOS_DO_MONTE, ...MODELOS_DO_MONTE_DA_FEIRA]],
    ['big', [...MODELOS_DO_GRANDE, ...MODELOS_DO_GRANDE_DA_FEIRA, ...MODELOS_DO_GRANDE_DO_PARQUE]],
    ['dirt', MODELOS_DA_SUJEIRA],
  ];
  const achado: Array<[TipoDoAlvo, NomeDoModelo]> = [];
  for (const [tipo, porArea] of listas) {
    for (const nome of new Set(porArea.flat())) achado.push([tipo, nome]);
  }
  // O monte misto entra a mais, uma vez por área, mesmo onde não é o do material.
  achado.push(['pile', 'mixed'], ['drain', MODELO_DO_RALO]);
  return achado;
}

/** Uma cópia do material do modelo, para mudar só a dela. */
function copiarMaterial(origem: Object3D): Material | undefined {
  let material: Material | undefined;
  origem.traverse((filho) => {
    if (material || !(filho instanceof Mesh)) return;
    const primeiro = Array.isArray(filho.material) ? filho.material[0] : filho.material;
    material = primeiro?.clone();
  });
  return material;
}

/** Sujeira cola no piso: o material próprio a puxa para a frente, sem pisca. */
function materialDaSujeira(origem: Object3D, nome: NomeDoModelo): Material | undefined {
  const material = copiarMaterial(origem);
  if (material instanceof ShaderMaterial)
    material.defines = { ...material.defines, ...definirMancha(nome) };
  if (material) {
    material.polygonOffset = true;
    material.polygonOffsetFactor = DESENHO.fatorDoDesvioDoPoligonoDaSujeira;
    material.polygonOffsetUnits = DESENHO.unidadesDoDesvioDoPoligonoDaSujeira;
  }
  return material;
}

/** O monte coberto de lama, que a mangueira tira: um material só para todos. */
function materialCoberto(origem: Object3D): Material | undefined {
  const material = copiarMaterial(origem);
  if (!(material instanceof ShaderMaterial)) return undefined;
  material.defines = { ...material.defines, COATED: '' };
  return material;
}

/** As reservas de um modelo: a leve e, onde o nível pede, a normal. */
function criarPar(
  cena: Scene,
  modelos: AcervoDeModelos,
  [tipo, nome]: [TipoDoAlvo, NomeDoModelo],
  ajuste: AjusteDaQualidade,
  donos: number,
  camada: Material | undefined,
): Reservas {
  const capacidade = TOTAIS_DO_TIPO[tipo];
  const lod = TIPOS_DO_LOD.includes(tipo);
  const origem = lod ? modelos.pegarModeloDeLonge(nome) : modelos.pegarModelo(nome);
  const monte = tipo === 'pile';
  const olhar = {
    castShadow: ajuste.sombras && ajuste.sombrasDoDetalhe && (monte || tipo === 'big'),
    // No nível Leve, nada pequeno entra no reflexo da água.
    area:
      tipo === 'loose' || tipo === 'dirt' || !ajuste.sombrasDoDetalhe ? DESENHO.semReflexoArea : 0,
    coberto: monte && camada !== undefined,
    material: monte ? camada : undefined,
  };
  const material = tipo === 'dirt' ? materialDaSujeira(origem, nome) : olhar.material;
  const pintada = tipo === 'dirt' && ehPintura(nome) ? criarPinturaDoPiso(origem) : origem;
  const longe = criarReservaDaInstancia(cena, pintada, capacidade, donos, { ...olhar, material });
  const perto =
    lod && ajuste.desenhoDoNormalEmMetros > 0
      ? criarReservaDaInstancia(cena, modelos.pegarModelo(nome), capacidade, donos, olhar)
      : null;
  return { longe, perto };
}

export function criarReservas(
  cena: Scene,
  modelos: AcervoDeModelos,
  ajuste: AjusteDaQualidade,
  donos: number,
): Map<string, Reservas> {
  const reservas = new Map<string, Reservas>();
  const camada = materialCoberto(modelos.pegarModeloDaLuz('mixed'));
  for (const entrada of modelosPorTipo()) {
    const par = criarPar(cena, modelos, entrada, ajuste, donos, camada);
    reservas.set(`${entrada[0]}:${entrada[1]}`, par);
  }
  return reservas;
}
