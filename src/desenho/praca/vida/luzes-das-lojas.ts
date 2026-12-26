// O brilho das lâmpadas e das janelas das lojas.
import { Mesh, PlaneGeometry, type Scene, SphereGeometry } from 'three';
import { VIDA_DA_PRACA as LIFE } from '#configuracao/praca/praca-viva';
import { LOJAS } from '#configuracao/reabertura/lojas';
import { basic, type Efeito, lugar, yDoTerreno } from '#desenho/praca/vida/lugar-na-praca';

const LAMPADA = 6;

export function brilhoDaLampada(cena: Scene): Efeito {
  const { x, z } = lugar(LAMPADA);
  const brilho = new Mesh(
    new SphereGeometry(LIFE.lampada.raioDoBrilhoEmMetros, 10, 8),
    basic(LIFE.lampada.cor, 0.7),
  );
  brilho.position.set(x, yDoTerreno(x, z) + LIFE.lampada.alturaDoBrilhoEmMetros, z);
  brilho.visible = false;
  cena.add(brilho);
  return {
    atualizar(estado) {
      brilho.visible = estado.reabertura.consertado[LAMPADA] === true;
    },
  };
}

export function janelasDaLoja(cena: Scene): Efeito {
  const W = LIFE.janela;
  const paineis = LOJAS.map((loja) => {
    const painel = new Mesh(
      new PlaneGeometry(W.larguraEmMetros, W.alturaEmMetros),
      basic(W.cor, W.opacidade),
    );
    const paraFrente = LOJAS.length > 0 ? W.paraFrenteEmMetros : 0;
    painel.position.set(
      loja.x + Math.sin(loja.rotationY) * paraFrente,
      loja.y + W.alturaDoCentroEmMetros,
      loja.z + Math.cos(loja.rotationY) * paraFrente,
    );
    painel.rotation.y = loja.rotationY;
    painel.visible = false;
    cena.add(painel);
    return painel;
  });
  return {
    atualizar(estado) {
      for (const [indice, painel] of paineis.entries())
        painel.visible = estado.terminado || estado.reabertura.shopOpen[indice] === true;
    },
  };
}
