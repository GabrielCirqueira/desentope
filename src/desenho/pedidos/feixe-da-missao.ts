// O feixe de luz fraco no lugar da missão marcada, para achar de longe.
import { AdditiveBlending, CylinderGeometry, Mesh, MeshBasicMaterial, type Scene } from 'three';
import { FEIXE_DA_MISSAO as FEIXE } from '#configuracao/missoes/caminho';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export function criarFeixeDaMissao(cena: Scene) {
  const { raioEmMetros: raio, alturaEmMetros: altura } = FEIXE;
  const material = new MeshBasicMaterial({
    color: FEIXE.cor,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const feixe = new Mesh(new CylinderGeometry(raio, raio, altura, 12, 1, true), material);
  feixe.visible = false;
  cena.add(feixe);
  return {
    atualizar(estado: EstadoDoJogo): void {
      const { ponto } = estado.missoes;
      feixe.visible = false;
      if (!ponto) return;
      const metros = Math.hypot(estado.jogador.x - ponto.x, estado.jogador.z - ponto.z);
      if (metros <= FEIXE.sumirEmMetros) return;
      const longe = (metros - FEIXE.sumirEmMetros) / (FEIXE.cheioEmMetros - FEIXE.sumirEmMetros);
      feixe.visible = true;
      material.opacity = FEIXE.opacidade * Math.min(1, longe) * pegarBrilho(cena);
      const chao = dadosDe(estado).terreno.alturaEm(ponto.x, ponto.z) ?? 0;
      feixe.position.set(ponto.x, chao + altura / 2, ponto.z);
    },
  };
}
