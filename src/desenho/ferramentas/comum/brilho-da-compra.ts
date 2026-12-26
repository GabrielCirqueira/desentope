// A ferramenta recém-comprada brilha no cabo no primeiro uso, para a pessoa sentir a compra.
import { AdditiveBlending, CylinderGeometry, Mesh, MeshBasicMaterial, type Object3D } from 'three';
import { BRILHO_DA_COMPRA as BRILHO } from '#configuracao/ferramentas/comum/brilho-da-compra';
import { ANEIS_DO_NIVEL } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { fatiaEm } from '#desenho/ferramentas/comum/anel-de-nivel';

export function criarBrilhoDaCompra() {
  const material = new MeshBasicMaterial({
    color: BRILHO.cor,
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const luva = new Mesh(new CylinderGeometry(1, 1, 1, 14, 1, true), material);
  luva.name = 'purchase-glow';
  luva.visible = false;
  let comprada: string | null = null;
  let janela = 0;
  let restante = 0;
  let meio = 0;
  let escala = 1;

  const vestir = (objeto: Object3D, id: string): void => {
    const altura = ANEIS_DO_NIVEL.alturaEmMetros[id];
    if (!altura) return;
    const { x, z, raio } = fatiaEm(objeto, altura);
    objeto.add(luva);
    meio = altura;
    luva.position.set(x, altura, z);
    luva.scale.set(
      raio * BRILHO.fatorDoRaio,
      BRILHO.comprimentoEmMetros,
      raio * BRILHO.fatorDoRaio,
    );
    restante = BRILHO.duracaoEmSegundos;
  };

  return {
    definirEscala(valor: number): void {
      escala = valor;
    },
    comprou(ferramenta: string): void {
      comprada = ferramenta;
      janela = BRILHO.janelaEmSegundos;
    },
    atualizar(naMao: string | null, objeto: Object3D, usando: boolean, dtEmSegundos: number): void {
      janela = Math.max(0, janela - dtEmSegundos);
      if (usando && janela > 0 && comprada !== null && comprada === naMao) {
        comprada = null;
        vestir(objeto, naMao);
      }
      luva.visible = restante > 0;
      if (restante <= 0) return;
      restante = Math.max(0, restante - dtEmSegundos);
      const parte = 1 - restante / BRILHO.duracaoEmSegundos;
      luva.position.y = meio + (parte * 2 - 1) * BRILHO.corridaEmMetros;
      material.opacity = Math.sin(parte * Math.PI) * BRILHO.opacidade * escala;
    },
  };
}
