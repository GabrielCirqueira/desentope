// As marcas do pedido no mundo: o "!" sobre quem pede e o contorno pontilhado no chão.

import {
  CylinderGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import { DESENHO_DOS_MORADORES } from '#configuracao/moradores/moradores-na-tela';
import { MARCAS_DO_PEDIDO as MARKS } from '#configuracao/pedidos/cartao-do-pedido';
import { criarContornoDoQueFalta } from '#desenho/pedidos/contorno-do-que-falta';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { regrasDoPedido } from '#regras/pedidos/andamento-do-pedido';
import { ehDeLimparLugar } from '#regras/pedidos/falta-no-pedido';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const provisorio = new Object3D();

function criarBatida(cena: Object3D, tinta: MeshBasicMaterial): Group {
  const { cauleEmMetros, raioEmMetros } = MARKS.batida;
  const caule = new Mesh(
    new CylinderGeometry(raioEmMetros * 1.2, raioEmMetros * 0.6, cauleEmMetros, 8),
    tinta,
  );
  caule.position.y = cauleEmMetros / 2 + raioEmMetros * 2.6;
  const ponto = new Mesh(new SphereGeometry(raioEmMetros, 8, 6), tinta);
  const batida = new Group();
  batida.add(caule, ponto);
  batida.visible = false;
  cena.add(batida);
  return batida;
}

/** Onde o contorno fica e que raio tem; nada quando não há pedido. */
function pontoMarcado(estado: EstadoDoJogo): { x: number; z: number; raio: number } | null {
  const { pedido } = estado.reabertura;
  const regras = regrasDoPedido(estado, pedido.regra);
  if (pedido.etapa === 'none' || !regras) return null;
  const alvo = estado.alvos[pedido.indiceDoAlvo];
  // Num pedido de limpar, quem marca é o contorno do que falta.
  if (ehDeLimparLugar(regras)) return null;
  if (alvo && pedido.indiceDoAlvo >= 0)
    return { x: alvo.x, z: alvo.z, raio: MARKS.anel.raioDoAlvoEmMetros };
  if (pedido.xDoPonto === 0 && pedido.zDoPonto === 0) return null;
  return { x: pedido.xDoPonto, z: pedido.zDoPonto, raio: MARKS.anel.raioDoAlvoEmMetros };
}

function desenharAnel(anel: InstancedMesh, raio: number, virada: number): void {
  const { tracos, parteDoTraco, larguraEmMetros } = MARKS.anel;
  const passo = (Math.PI * 2) / tracos;
  for (let i = 0; i < tracos; i++) {
    const angulo = i * passo + virada;
    provisorio.position.set(Math.cos(angulo) * raio, 0, Math.sin(angulo) * raio);
    provisorio.rotation.set(-Math.PI / 2, 0, -angulo);
    provisorio.scale.set(larguraEmMetros, raio * passo * parteDoTraco, 1);
    provisorio.updateMatrix();
    anel.setMatrixAt(i, provisorio.matrix);
  }
  anel.instanceMatrix.needsUpdate = true;
}

export function criarMarcasDoPedido(cena: Object3D) {
  const tinta = new MeshBasicMaterial({ color: MARKS.batida.cor });
  // O "!" aparece por cima de árvore e parede: senão não se acha quem pede.
  const acima = new MeshBasicMaterial({ color: MARKS.batida.cor, depthTest: false });
  const batida = criarBatida(cena, acima);
  for (const parte of batida.children) parte.renderOrder = 2;
  const anel = new InstancedMesh(new PlaneGeometry(1, 1), tinta, MARKS.anel.tracos);
  anel.frustumCulled = false;
  anel.visible = false;
  cena.add(anel);
  const contornar = criarContornoDoQueFalta(cena, tinta);
  let relogio = 0;
  return {
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      relogio += segundos;
      contornar(estado, segundos);
      const { pedido } = estado.reabertura;
      const pedindo = pedido.etapa === 'offered' && pedido.mandante;
      const pose = pedindo ? poseDoMorador(estado, pedindo) : null;
      batida.visible = pose !== null;
      const terreno = dadosDe(estado).terreno;
      if (pose) {
        const balanco = Math.sin(
          relogio * DESENHO_DOS_MORADORES.marcador.balancoEmHertz * Math.PI * 2,
        );
        const y = (terreno.alturaEm(pose.x, pose.z) ?? 0) + MARKS.batida.alturaEmMetros;
        batida.position.set(
          pose.x,
          y + balanco * DESENHO_DOS_MORADORES.marcador.balancoEmMetros,
          pose.z,
        );
        const longe = Math.hypot(estado.jogador.x - pose.x, estado.jogador.z - pose.z);
        batida.scale.setScalar(
          Math.min(MARKS.crescimento.maximo, Math.max(1, longe / MARKS.crescimento.inicioEmMetros)),
        );
      }
      const ponto = pontoMarcado(estado);
      anel.visible = ponto !== null;
      if (!ponto) return;
      const y = (terreno.alturaEm(ponto.x, ponto.z) ?? 0) + MARKS.anel.elevacaoEmMetros;
      anel.position.set(ponto.x, y, ponto.z);
      desenharAnel(anel, ponto.raio, relogio * MARKS.anel.viradaEmRadianosPorSegundo);
    },
  };
}
