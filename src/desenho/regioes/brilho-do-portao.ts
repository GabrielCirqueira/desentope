// A moldura de luz no portão da Feira: chama quem acabou a praça.
import {
  AdditiveBlending,
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  type Scene,
} from 'three';
import { PORTAIS_DA_PRACA } from '#configuracao/regioes/portoes';
import { DESENHO_DO_PORTAL } from '#configuracao/regioes/portoes-na-tela';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { ehHoraDaFeira } from '#regras/regioes/portoes';

const { chamado: C } = DESENHO_DO_PORTAL;

function criarMoldura(material: MeshBasicMaterial): Object3D {
  const moldura = new Group();
  const { larguraEmMetros: largura, alturaEmMetros: altura, bordaEmMetros: borda } = C;
  for (const lado of [-1, 1]) {
    const poste = new Mesh(new BoxGeometry(borda, altura, borda), material);
    poste.position.set((lado * largura) / 2, altura / 2, 0);
    moldura.add(poste);
  }
  const alto = new Mesh(new BoxGeometry(largura + borda, borda, borda), material);
  alto.position.y = altura + borda / 2;
  moldura.add(alto);
  return moldura;
}

export function criarBrilhoDoPortao(cena: Scene) {
  const material = new MeshBasicMaterial({
    color: C.cor,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const moldura = criarMoldura(material);
  const portal = PORTAIS_DA_PRACA.find((lugar) => lugar.to === 'market');
  if (portal) {
    const chao = dadosDaRegiao('plaza').terreno.alturaEm(portal.x, portal.z) ?? 0;
    moldura.position.set(portal.x, chao, portal.z);
    moldura.rotation.y = portal.rotationY;
  }
  moldura.visible = false;
  cena.add(moldura);
  let tempo = 0;
  return (estado: EstadoDoJogo, dtEmSegundos: number): void => {
    tempo += dtEmSegundos;
    moldura.visible = ehHoraDaFeira(estado);
    const onda = Math.sin(tempo * C.pulsosPorSegundo * Math.PI * 2);
    material.opacity = (C.opacidade + C.opacidadeDoPulso * onda) * pegarBrilho(cena);
  };
}
