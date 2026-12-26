// A loja aberta (F15): a vitrine acesa, o morador na porta e o saquinho quando o aluguel está cheio.
import {
  AdditiveBlending,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { LOJA } from '#configuracao/reabertura/lojas';
import { LOJA_ABERTA as VIEW } from '#configuracao/regioes/portoes-na-tela';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';

/** O que todas as lojas dividem: cada forma e cada cor existe uma vez só. */
function criarPartes() {
  return {
    brilho: new PlaneGeometry(VIEW.brilho.larguraEmMetros, VIEW.brilho.alturaEmMetros),
    tintaDoBrilho: new MeshBasicMaterial({
      color: VIEW.brilho.cor,
      transparent: true,
      opacity: VIEW.brilho.opacidade,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    barriga: new SphereGeometry(VIEW.saco.raioEmMetros, 10, 8),
    pescoco: new CylinderGeometry(
      VIEW.saco.raioEmMetros * 0.35,
      VIEW.saco.raioEmMetros * 0.5,
      0.14,
      8,
    ),
    topo: new ConeGeometry(VIEW.saco.raioEmMetros * 0.5, 0.18, 8),
    pano: new MeshLambertMaterial({ color: VIEW.saco.cor, emissive: VIEW.saco.corDoBrilho }),
    amarracao: new MeshLambertMaterial({ color: VIEW.saco.corDaAmarracao }),
  };
}
type Partes = ReturnType<typeof criarPartes>;

function sacoDe(partes: Partes): Group {
  const saco = new Group();
  const raio = VIEW.saco.raioEmMetros;
  const barriga = new Mesh(partes.barriga, partes.pano);
  barriga.scale.y = 0.85;
  const pescoco = new Mesh(partes.pescoco, partes.amarracao);
  pescoco.position.y = raio * 0.85;
  const topo = new Mesh(partes.topo, partes.pano);
  topo.position.y = raio * 0.85 + 0.14;
  topo.rotation.x = Math.PI;
  saco.add(barriga, pescoco, topo);
  saco.position.set(0, VIEW.saco.alturaEmMetros, VIEW.saco.paraForaEmMetros);
  return saco;
}

export interface LojaAberta {
  raiz: Group;
  saco: Group;
  pessoa: Object3D;
}

export function criarLojasAbertas(modelos: AcervoDeModelos) {
  const partes = criarPartes();
  let relogio = 0;
  return {
    /** Os três enfeites da loja `index`, presos ao grupo dela. */
    montar(grupo: Object3D, indice: number): LojaAberta {
      const raiz = new Group();
      const brilho = new Mesh(partes.brilho, partes.tintaDoBrilho);
      brilho.position.set(0, VIEW.brilho.centroEmMetros, VIEW.brilho.paraForaEmMetros);
      const nome = VIEW.vendedores[indice % VIEW.vendedores.length] as NomeDoModelo;
      const pessoa = modelos.pegarModeloDaLuz(nome).clone();
      pessoa.position.set(...VIEW.pontoDoVendedor);
      const saco = sacoDe(partes);
      raiz.add(brilho, pessoa, saco);
      raiz.visible = false;
      grupo.add(raiz);
      return { raiz, saco, pessoa };
    },
    atualizar(loja: LojaAberta, aberto: boolean, aluguelEmSegundos: number): void {
      loja.raiz.visible = aberto;
      if (!aberto) return;
      loja.saco.visible = aluguelEmSegundos >= LOJA.aluguelMaximoEmMinutos * 60;
      loja.saco.position.y =
        VIEW.saco.alturaEmMetros + Math.sin(relogio * 3) * VIEW.saco.balancoEmMetros;
      loja.pessoa.position.y =
        VIEW.pontoDoVendedor[1] + Math.sin(relogio * 3) * VIEW.respiracaoDoVendedorEmMetros;
    },
    passo(dtEmSegundos: number): void {
      relogio += dtEmSegundos;
    },
  };
}
