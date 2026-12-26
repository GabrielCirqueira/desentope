// O carrinho da feira: `wheelbarrow` com as alças viradas para a pessoa,
// carga visível em 4 alturas distintas e caçamba que vira sobre a roda ao descarregar.
import { BoxGeometry, Group, Mesh, MeshLambertMaterial, type Scene } from 'three';
import { DESENHO_DA_CARGA_DO_CARRINHO } from '#configuracao/feira/carrinho';
import { CARRINHO } from '#configuracao/jogador/pontos-de-uso';
import { DESENHO_DO_CARRINHO } from '#configuracao/regioes/portoes-na-tela';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  carrinhoDisponivel,
  enchimentoDoCarrinho,
  jogadorPertoDoCarrinho,
  quantidadeDeCarrinhos,
} from '#regras/feira/carga-do-carrinho';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface DesenhoDoCarrinho {
  atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void;
  dispose(): void;
}

function estadoDoProximoDespejo(estado: EstadoDoJogo, ativo: boolean): boolean {
  const { venda } = estado;
  if (venda.segundos === 0) return false;
  if (ativo) return true;
  return (
    jogadorPertoDoCarrinho(estado) && (quantidadeDeCarrinhos(estado) > 0 || venda.carga === 'cart')
  );
}

function avancarDespejo(despejo: number, ativo: boolean, dt: number): number {
  const velocidade = ativo
    ? DESENHO_DA_CARGA_DO_CARRINHO.despejoParaCimaPorSegundo
    : -DESENHO_DA_CARGA_DO_CARRINHO.despejoParaBaixoPorSegundo;
  return Math.min(1, Math.max(0, despejo + dt * velocidade));
}

/** O carrinho num pivô no eixo da roda, para virar na caçamba. */
function montarCarrinho(modelos: AcervoDeModelos) {
  const grupo = new Group();
  const pivo = new Group();
  pivo.position.set(
    0,
    DESENHO_DA_CARGA_DO_CARRINHO.yDoEixoDaRoda,
    DESENHO_DA_CARGA_DO_CARRINHO.zDoEixoDaRoda,
  );
  grupo.add(pivo);

  const portador = new Group();
  portador.position.set(
    0,
    -DESENHO_DA_CARGA_DO_CARRINHO.yDoEixoDaRoda,
    -DESENHO_DA_CARGA_DO_CARRINHO.zDoEixoDaRoda,
  );
  pivo.add(portador);

  const corpo = modelos.pegarModeloDaLuz('wheelbarrow').clone();
  // No .glb as alças apontam para -z e a roda para +z; girado meia volta, as alças ficam na mão (+z).
  corpo.rotation.y = Math.PI;
  portador.add(corpo);
  return { grupo, pivo, portador };
}

export function criarDesenhoDoCarrinho(cena: Scene, modelos: AcervoDeModelos): DesenhoDoCarrinho {
  const { grupo, pivo, portador } = montarCarrinho(modelos);

  const geometrias: BoxGeometry[] = [];
  const materials: MeshLambertMaterial[] = [];
  const categorias = DESENHO_DA_CARGA_DO_CARRINHO.categorias.map((categoria, indice) => {
    const geometria = new BoxGeometry(categoria.w, categoria.h, categoria.d);
    const material = new MeshLambertMaterial({ color: categoria.cor });
    const malha = new Mesh(geometria, material);
    malha.position.set((indice % 2 === 0 ? -1 : 1) * 0.02, categoria.y, categoria.z);
    malha.rotation.y = (indice % 2 === 0 ? 1 : -1) * 0.08;
    malha.visible = false;
    portador.add(malha);
    geometrias.push(geometria);
    materials.push(material);
    return malha;
  });

  grupo.visible = false;
  cena.add(grupo);
  let tempo = 0;
  let despejo = 0;
  let carrinhoDespejando = false;
  return {
    atualizar(estado, dt) {
      const mostrar = carrinhoDisponivel(estado);
      grupo.visible = mostrar;
      if (!mostrar) return;
      tempo += dt;
      const { carrinho } = estado;
      const enchimento = enchimentoDoCarrinho(estado);
      const nivel =
        enchimento <= 0
          ? 0
          : Math.min(CARRINHO.niveisDaCarga, Math.ceil(enchimento * CARRINHO.niveisDaCarga));
      for (const [indice, malha] of categorias.entries()) malha.visible = indice < nivel;

      carrinhoDespejando = estadoDoProximoDespejo(estado, carrinhoDespejando);
      despejo = avancarDespejo(despejo, carrinhoDespejando, dt);
      pivo.rotation.x = -despejo * DESENHO_DA_CARGA_DO_CARRINHO.despejoEmRadianos;

      const terreno = dadosDe(estado).terreno.alturaEm(carrinho.x, carrinho.z) ?? 0;
      grupo.position.set(carrinho.x, terreno, carrinho.z);
      grupo.rotation.y = carrinho.giro;
      const andando = carrinho.segurado && enchimento > 0.75;
      grupo.rotation.z = andando
        ? Math.sin(tempo * DESENHO_DO_CARRINHO.bamboleioEmHertz * Math.PI * 2) *
          DESENHO_DO_CARRINHO.bamboleioEmRadianos
        : 0;
    },
    dispose() {
      cena.remove(grupo);
      for (const geometria of geometrias) geometria.dispose();
      for (const material of materials) material.dispose();
    },
  };
}
