// O portão de volta à praça, dentro da Feira e do Parque: a mesma grade aberta, com placa e luz,
// e a entrada atrás dela no lugar da fachada que parecia vitrine.
import { AdditiveBlending, Group, MeshBasicMaterial, type Object3D } from 'three';
import { CENA_DO_PORTAL } from '#configuracao/regioes/cenario-do-portao';
import type { ItemDoMapa } from '#configuracao/regioes/mapa';
import type { Portal } from '#configuracao/regioes/portoes';
import { DESENHO_DO_PORTAL } from '#configuracao/regioes/portoes-na-tela';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarMoldura } from '#desenho/regioes/brilho-do-portao';
import { criarPlacaDoPortao } from '#desenho/regioes/placa-do-portao';
import { coordenadaDaParede, itensNaParede, montarFundo } from '#desenho/regioes/portoes';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const { chamado: C } = DESENHO_DO_PORTAL;

export function criarPortaoDeVolta(
  grupo: Object3D,
  modelos: AcervoDeModelos,
  regiao: IdDaRegiao,
): { escondidos: ReadonlySet<ItemDoMapa>; dispose(): void } {
  const { gate: portao, mapa } = dadosDaRegiao(regiao);
  if (portao === null) return { escondidos: new Set(), dispose: () => {} };
  const [x, y, z] = portao.position;
  // O mapa guarda o giro de quem entra; o desenho dos portões olha para fora.
  const portal: Portal = { to: portao.to, x, z, rotationY: portao.rotationY + Math.PI };
  montarFundo(grupo, modelos, portal, y);
  const dobradica = new Group();
  dobradica.position.set(
    x - Math.cos(portal.rotationY) * CENA_DO_PORTAL.dobradicaEmMetros,
    y,
    z + Math.sin(portal.rotationY) * CENA_DO_PORTAL.dobradicaEmMetros,
  );
  dobradica.rotation.y = portal.rotationY + DESENHO_DO_PORTAL.anguloAberto;
  const grade = modelos.pegarModeloDaLuz('fence-gate').clone();
  grade.position.x = CENA_DO_PORTAL.dobradicaEmMetros;
  dobradica.add(grade);
  const material = new MeshBasicMaterial({
    color: C.cor,
    transparent: true,
    opacity: C.opacidade,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const moldura = criarMoldura(material);
  moldura.position.set(x, y, z);
  moldura.rotation.y = portal.rotationY;
  grupo.add(dobradica, moldura);
  const placa = criarPlacaDoPortao(grupo, portal, y);
  return {
    escondidos: new Set(itensNaParede(mapa, coordenadaDaParede(portal))),
    dispose() {
      placa.dispose();
      material.dispose();
    },
  };
}
