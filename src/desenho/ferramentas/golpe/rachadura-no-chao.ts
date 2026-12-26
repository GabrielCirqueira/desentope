// A rachadura da marreta 20: corre pelo chão a partir da batida e some.
import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, type Scene } from 'three';
import { DESENHO_DA_RACHADURA } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { NIVEIS_DA_MARRETA } from '#configuracao/ferramentas/golpe/niveis-da-marreta';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const PONTOS = DESENHO_DA_RACHADURA.trechos + 1;
/** Dois triângulos por trecho. */
const POR_TRECHO = 6;

export function criarDesenhoDaRachadura(cena: Scene) {
  const geometria = new BufferGeometry();
  const posicoes = new BufferAttribute(new Float32Array(PONTOS * 2 * 3), 3);
  const indice: number[] = [];
  for (let i = 0; i < DESENHO_DA_RACHADURA.trechos; i++) {
    const a = i * 2;
    indice.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geometria.setAttribute('position', posicoes);
  geometria.setIndex(indice);
  const material = new MeshBasicMaterial({ color: DESENHO_DA_RACHADURA.cor, side: 2 });
  const malha = new Mesh(geometria, material);
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  let segundos = 0;

  function deitar(estado: EstadoDoJogo, x: number, y: number, z: number, giro: number): void {
    const [paraFrenteX, paraFrenteZ] = [-Math.sin(giro), -Math.cos(giro)];
    const { terreno } = dadosDe(estado);
    for (let i = 0; i < PONTOS; i++) {
      const aoLongo = (i / DESENHO_DA_RACHADURA.trechos) * NIVEIS_DA_MARRETA.rachaduraEmMetros;
      const zig =
        (i % 2 === 0 ? -1 : 1) * DESENHO_DA_RACHADURA.ziguezagueEmMetros * (i === 0 ? 0 : 1);
      // Mais fina na ponta.
      const meio = (DESENHO_DA_RACHADURA.larguraEmMetros / 2) * (1 - i / PONTOS);
      const px = x + paraFrenteX * aoLongo - paraFrenteZ * zig;
      const pz = z + paraFrenteZ * aoLongo + paraFrenteX * zig;
      const chao = Math.max(terreno.alturaEm(px, pz) ?? y, pegarAguaDaPracaEmMetros(estado));
      const py = chao + DESENHO_DA_RACHADURA.elevacaoEmMetros;
      posicoes.setXYZ(i * 2, px - paraFrenteZ * meio, py, pz + paraFrenteX * meio);
      posicoes.setXYZ(i * 2 + 1, px + paraFrenteZ * meio, py, pz - paraFrenteX * meio);
    }
    posicoes.needsUpdate = true;
  }

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'rachaduraCorreu') return;
      deitar(estado, evento.x, evento.y, evento.z, evento.giro);
      segundos = 0;
      malha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (!malha.visible) return;
      segundos += dtEmSegundos;
      const parte = Math.min(1, segundos / DESENHO_DA_RACHADURA.corridaEmSegundos);
      geometria.setDrawRange(0, Math.ceil(parte * DESENHO_DA_RACHADURA.trechos) * POR_TRECHO);
      malha.visible = segundos < DESENHO_DA_RACHADURA.ficadaEmSegundos;
    },
  };
}
