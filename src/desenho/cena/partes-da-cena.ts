// Monta os grupos da cena: raros, final, consertos e objetos grandes.
import { type PerspectiveCamera, type Scene, Vector3, type WebGLRenderer } from 'three';
import { DESENHO_DO_FINAL } from '#configuracao/final/cena-final';
import { REABERTURA } from '#configuracao/lixo/area-quase-limpa';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import { TOM_DO_LODO } from '#configuracao/regioes/aparencia-das-regioes';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarDesenhoDasVendas } from '#desenho/comercio/venda';
import { criarFogos } from '#desenho/efeitos/fogos';
import { criarPapelColorido } from '#desenho/efeitos/papel-colorido';
import { criarDesenhoDoFinal } from '#desenho/final/final';
import { criarBrilhoDoResto } from '#desenho/lixo/areas/brilho-do-resto';
import { criarLocalizador, criarOnda } from '#desenho/lixo/areas/localizador-do-que-falta';
import type { criarImpactos } from '#desenho/lixo/montes/impactos';
import type { criarEfeitosDaPuxada } from '#desenho/lixo/pecas/efeitos-da-puxada';
import { criarBrilhoDoBloco } from '#desenho/lodo/brilho-do-bloco';
import { criarDesenhoDaFerramentaDoChao } from '#desenho/lodo/escovao';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { criarMantoDeLama } from '#desenho/lodo/lama/manto-de-lama';
import { criarDesenhoDoLodo } from '#desenho/lodo/lodo';
import { criarEstouroDaMoeda } from '#desenho/objetos-grandes/moedas-que-saltam';
import { criarExtrasDoGrande } from '#desenho/objetos-grandes/notas-bolas-e-papeis';
import { criarDesenhoDoObjetoDoGrande } from '#desenho/objetos-grandes/objeto-grande';
import { criarFeixeDaMissao } from '#desenho/pedidos/feixe-da-missao';
import { criarPlacar } from '#desenho/praca/placar';
import { criarDesenhoDaPrateleira } from '#desenho/raros/prateleira';
import { criarDesenhoDoRaro } from '#desenho/raros/raro';
import { criarDesenhoDoAluguel } from '#desenho/reabertura/aluguel';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** Tudo dos raros: os da pilha e os da prateleira. */
export function criarRaros(cena: Scene, camera: PerspectiveCamera, modelos: AcervoDeModelos) {
  const noMonte = criarDesenhoDoRaro(cena, camera, modelos);
  const modeloDaPrateleira = cena.getObjectByName('shelf');
  if (!modeloDaPrateleira) throw new Error('A praça não tem a prateleira');
  const prateleira = criarDesenhoDaPrateleira(modeloDaPrateleira, modelos);
  return {
    reagir: noMonte.reagir,
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      noMonte.atualizar(estado, dtEmSegundos);
      prateleira.atualizar(estado);
    },
  };
}

/**
 * Onde os objetos grandes pousam: o caminhão do mapa. Peça estática vai fundida na malha da praça,
 * então a posição vem do mapa, não da cena.
 */
function acharCaminhao(): Vector3 {
  const item = BASE_DA_PRACA.items.find((candidato) => candidato.model.endsWith('vacuum-truck'));
  if (!item) throw new Error('O mapa da praça não tem o caminhão');
  const [x, y, z] = item.position;
  return new Vector3(x, y, z);
}

/** O tampão no cano e o confete de quando tudo acaba. */
export function criarFinal(cena: Scene, todoLugar: Scene, modelos: AcervoDeModelos) {
  const tampao = criarDesenhoDoFinal(cena, modelos);
  const papelColorido = criarPapelColorido(cena);
  const fogos = criarFogos(todoLugar);
  // O troféu do Cidade 100%.
  const trofeu = modelos.pegarModelo('trophy').clone();
  trofeu.position.set(
    REABERTURA.fountain.x + DESENHO_DO_FINAL.trophy.dx,
    REABERTURA.fountain.y,
    REABERTURA.fountain.z + DESENHO_DO_FINAL.trophy.dz,
  );
  trofeu.scale.setScalar(DESENHO_DO_FINAL.trophy.escala);
  trofeu.visible = false;
  cena.add(trofeu);
  return {
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      tampao.atualizar(estado, dtEmSegundos);
      papelColorido.atualizar(dtEmSegundos);
      trofeu.visible = estado.cidadePerfeita && estado.regiao === 'plaza';
      fogos.atualizar(dtEmSegundos);
    },
    reagir(evento: EventoDoJogo): void {
      if (evento.type === 'finalAcabou' || evento.type === 'festaDaCidade') papelColorido.estouro();
      if (evento.type === 'festaDaCidade' && evento.perfeito) {
        fogos.comecar(DESENHO_DO_FINAL.fogosEmSegundos);
      }
    },
  };
}

/** A praça voltando à vida: o feixe no que falta e a onda da área limpa. */
export function criarReabertura(cena: Scene) {
  const localizador = criarLocalizador(cena);
  const brilho = criarBrilhoDoResto(cena);
  const onda = criarOnda(cena);
  const feixe = criarFeixeDaMissao(cena);
  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'areaLimpa') return;
      const ralo = estado.alvos.find((t) => t.tipo === 'drain' && t.area === evento.area);
      if (ralo) onda.comecar(ralo.x, ralo.y, ralo.z);
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      localizador.atualizar(estado, dtEmSegundos);
      brilho.atualizar(estado, dtEmSegundos);
      onda.atualizar(dtEmSegundos);
      feixe.atualizar(estado);
    },
  };
}

/** O que o lodo pede: a imagem dele, a ferramenta de chão e o placar. */
export function criarLimpando(
  cena: Scene,
  todoLugar: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  desenhista: WebGLRenderer,
  ajuste: AjusteDaQualidade,
) {
  const lodo = criarDesenhoDoLodo(desenhista, ajuste);
  const manto = criarMantoDeLama(todoLugar, modelos, ajuste.malhaDaLamaEmMetros);
  const ferramenta = criarDesenhoDaFerramentaDoChao(
    todoLugar,
    camera,
    modelos,
    ajuste.malhaDaLamaEmMetros === 0,
  );
  const quadro = criarPlacar(cena, modelos);
  const brilho = criarBrilhoDoBloco(todoLugar);
  return {
    definirEscalaDoTremor: ferramenta.definirEscalaDoTremor,
    reagir: brilho.reagir,
    definirFerramentaVisivel: ferramenta.definirVisivel,
    definirPlacar: quadro.set,
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      const [r, g, b] = TOM_DO_LODO[estado.regiao];
      UNIFORMES_DO_LODO.uSludgeTint.value.set(r, g, b);
      UNIFORMES_DO_LODO.uGrass.value = estado.regiao === 'park' ? 1 : 0;
      lodo.atualizar(estado, dtEmSegundos);
      manto.atualizar(estado);
      ferramenta.atualizar(estado, dtEmSegundos);
      brilho.atualizar(dtEmSegundos);
    },
  };
}

/** O objeto grande voa até o caminhão, que balança quando ele pousa. */
export function criarObjetosGrandes(
  cena: Scene,
  modelos: AcervoDeModelos,
  impactos: ReturnType<typeof criarImpactos>,
  efeitos: ReturnType<typeof criarEfeitosDaPuxada>,
) {
  const voos = criarDesenhoDoObjetoDoGrande(cena, modelos, acharCaminhao(), (lugar, area) => {
    impactos.batidaDoCaminhao();
    efeitos.pousar(lugar, area);
  });
  const extras = criarExtrasDoGrande(cena);
  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      voos.reagir(evento, estado);
      extras.reagir(evento, estado);
    },
    atualizar(dtEmSegundos: number): void {
      voos.atualizar(dtEmSegundos);
      extras.atualizar(dtEmSegundos);
    },
    dispose(): void {
      voos.dispose();
      extras.dispose();
    },
  };
}

/** O dinheiro que se vê: as moedas do objeto grande e a venda na caçamba. */
export function criarDesenhoDoDinheiro(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
) {
  const moedas = criarEstouroDaMoeda(cena);
  const aluguel = criarDesenhoDoAluguel(cena, camera);
  const vendas = criarDesenhoDasVendas(cena, camera, modelos);
  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type === 'bonusDoGrande') moedas.estouro(evento.x, 0, evento.z);
      vendas.reagir(evento, estado);
      aluguel.reagir(evento, estado);
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      moedas.atualizar(dtEmSegundos);
      aluguel.atualizar(dtEmSegundos);
      vendas.atualizar(estado, dtEmSegundos);
    },
  };
}
