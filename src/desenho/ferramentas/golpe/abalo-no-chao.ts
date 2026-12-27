// Em volta da batida da marreta: os riscos no chão (nível 3) e a onda de poeira (nível 7).
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  type Scene,
} from 'three';
import { DESENHO_DO_ABALO as ABALO } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { NIVEIS_DA_MARRETA } from '#configuracao/ferramentas/golpe/niveis-da-marreta';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { nivelDe } from '#regras/ferramentas/comum/marcos-de-nivel';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Riscos deitados, do centro para fora, com raio 1: finos na ponta e tortos. */
function criarRiscos(): BufferGeometry {
  const vertices: number[] = [];
  for (let i = 0; i < ABALO.riscos; i++) {
    const angulo = (i / ABALO.riscos) * Math.PI * 2 + (i % 3) * 0.17;
    const comprimento = 0.6 + ((i * 5) % ABALO.riscos) / ABALO.riscos / 2.5;
    let [x, z] = [0, 0];
    for (let k = 0; k < ABALO.passos; k++) {
      const curva = angulo + (k % 2 === 0 ? 1 : -1) * ABALO.ziguezagueEmRadianos;
      const passo = comprimento / ABALO.passos;
      const [nx, nz] = [Math.cos(curva), Math.sin(curva)];
      const [largo, fino] = [k, k + 1].map(
        (n) => (ABALO.larguraEmMetros / ABALO.raioEmMetros / 2) * (1 - n / ABALO.passos),
      ) as [number, number];
      const [x1, z1] = [x + nx * passo, z + nz * passo];
      const [a, b] = [
        [x - nz * largo, 0, z + nx * largo],
        [x + nz * largo, 0, z - nx * largo],
      ];
      const [c, d] = [
        [x1 - nz * fino, 0, z1 + nx * fino],
        [x1 + nz * fino, 0, z1 - nx * fino],
      ];
      vertices.push(...[a, b, c, c, b, d].flatMap((canto) => canto ?? []));
      [x, z] = [x1, z1];
    }
  }
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3));
  return geometria;
}

/** Um anel de raio 1: cheio no meio da faixa, sumindo nas duas bordas e mais alto na de fora. */
function criarOnda(): Mesh<BufferGeometry, MeshBasicMaterial> {
  const { lados, faixa, tufos, cor } = ABALO.onda;
  const { r, g, b } = new Color(cor);
  const lugares: number[] = [];
  const cores: number[] = [];
  const indice: number[] = [];
  for (let i = 0; i <= lados; i++) {
    const angulo = (i / lados) * Math.PI * 2;
    const tufo = 1 - tufos * (0.5 + 0.5 * Math.sin(angulo * 7) * Math.cos(angulo * 4));
    for (const k of [0, 1, 2]) {
      const raio = 1 - faixa + (faixa * k) / 2;
      lugares.push(Math.cos(angulo) * raio, k / 2, Math.sin(angulo) * raio);
      cores.push(r, g, b, k === 1 ? tufo : 0);
    }
    if (i === lados) continue;
    const a = i * 3;
    for (const k of [a, a + 1]) indice.push(k, k + 3, k + 1, k + 1, k + 3, k + 4);
  }
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new BufferAttribute(new Float32Array(lugares), 3));
  geometria.setAttribute('color', new BufferAttribute(new Float32Array(cores), 4));
  geometria.setIndex(indice);
  const material = new MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  return new Mesh(geometria, material);
}

export function criarAbalo(cena: Scene) {
  const riscos = new Mesh(
    criarRiscos(),
    new MeshBasicMaterial({ color: ABALO.cor, side: DoubleSide }),
  );
  const onda = criarOnda();
  for (const malha of [riscos, onda]) {
    malha.visible = false;
    cena.add(malha);
  }
  let segundos = 0;
  let tamanho = 1;
  /** Comprou um nível: o próximo golpe estreia o efeito. */
  let estreia = false;

  function bater(estado: EstadoDoJogo, indice: number): void {
    const alvo = estado.alvos[indice];
    const nivel = nivelDe(estado, 'sledgehammer');
    if (!alvo || nivel < NIVEIS_DA_MARRETA.racharChaoEm) return;
    // Na frente do monte, do lado de quem bate: atrás dele ninguém veria.
    const { jogador } = estado;
    const metros = Math.hypot(jogador.x - alvo.x, jogador.z - alvo.z) || 1;
    const raio = Math.min(1, (RAIO_DO_ALVO_EM_METROS[alvo.tipo] * ABALO.parteDaFrente) / metros);
    const x = alvo.x + (jogador.x - alvo.x) * raio;
    const z = alvo.z + (jogador.z - alvo.z) * raio;
    const terreno = dadosDe(estado).terreno.alturaEm(x, z) ?? alvo.y;
    const y = Math.max(terreno, pegarAguaDaPracaEmMetros(estado)) + ABALO.elevacaoEmMetros;
    riscos.position.set(x, y, z);
    riscos.rotation.y = indice + estado.jogador.giro;
    onda.position.set(x, y, z);
    tamanho = estreia ? ABALO.estreia : 1;
    estreia = false;
    segundos = 0;
    riscos.visible = true;
    onda.visible = nivel >= NIVEIS_DA_MARRETA.ondaEm;
  }

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type === 'ferramentaComprada' && evento.ferramenta === 'sledgehammer')
        estreia = true;
      if (evento.type === 'golpeAcertou' && evento.ferramenta === 'sledgehammer')
        bater(estado, evento.alvo);
    },
    atualizar(dtEmSegundos: number): void {
      if (!riscos.visible) return;
      segundos += dtEmSegundos;
      const aberto = Math.min(1, segundos / ABALO.corridaEmSegundos);
      riscos.scale.setScalar(ABALO.raioEmMetros * tamanho * Math.max(0.01, aberto));
      riscos.visible = segundos < ABALO.ficadaEmSegundos;
      const { deEmMetros, ateEmMetros, alturaEmMetros, opacidade, segundos: dura } = ABALO.onda;
      const parte = Math.min(1, segundos / dura);
      // Sai depressa e perde força.
      const longe = 1 - (1 - parte) ** 2;
      const raio = (deEmMetros + (ateEmMetros - deEmMetros) * longe) * tamanho;
      onda.scale.set(raio, alturaEmMetros * tamanho * (1 - parte / 2), raio);
      onda.material.opacity = opacidade * (1 - parte);
      onda.visible &&= parte < 1;
    },
  };
}
