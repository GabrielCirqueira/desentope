// Os tomates soltos do pedido do Seu Jorge: a mesma esfera do caixote, numa instância só.
import { InstancedMesh, Matrix4, MeshBasicMaterial, type Object3D, SphereGeometry } from 'three';
import { CACA_DO_TOMATE, PEDIDOS } from '#configuracao/pedidos/pedidos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { tomateEscolhido } from '#regras/pedidos/tomates';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const lugar = new Matrix4();

export function criarTomatesDoPedido(cena: Object3D) {
  const { raioEmMetros, pontos, cor } = CACA_DO_TOMATE;
  const malha = new InstancedMesh(
    new SphereGeometry(raioEmMetros, 8, 6),
    new MeshBasicMaterial({ color: cor }),
    pontos.length,
  );
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  return (estado: EstadoDoJogo): void => {
    const { pedido } = estado.reabertura;
    malha.visible = pedido.etapa === 'accepted' && PEDIDOS[pedido.regra]?.meta === 'tomatoes';
    if (!malha.visible) return;
    let quantidade = 0;
    for (const [indice, [x, z]] of pontos.entries()) {
      if (tomateEscolhido(estado, indice)) continue;
      const y = dadosDe(estado).terreno.alturaEm(x, z) ?? 0;
      malha.setMatrixAt(quantidade, lugar.makeTranslation(x, y + raioEmMetros, z));
      quantidade += 1;
    }
    malha.count = quantidade;
    malha.instanceMatrix.needsUpdate = true;
  };
}
