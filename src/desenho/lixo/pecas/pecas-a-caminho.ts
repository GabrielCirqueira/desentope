// As peças que saem do alvo e vão para a mochila.
import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarPecasRolando, ROLANDO } from '#desenho/ferramentas/gancho/pecas-rolando';
import { criarPecasVoando } from '#desenho/lixo/pecas/pecas-voando';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { ehFerramentaDoGolpe } from '#regras/ferramentas/golpe/golpe';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const mochila = new Vector3();
const rolagemDe = new Vector3();
const rolagemPara = new Vector3();

/** As peças que saíram do alvo a caminho da mochila: voando ou, no gancho, rolando pelo chão. */
export function criarPecasTiradas(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  ferramenta: DesenhoDaFerramenta,
  quantidadeDeAreas: number,
) {
  const voando = criarPecasVoando(cena, camera, modelos, quantidadeDeAreas);
  const rolando = criarPecasRolando(cena, camera, modelos);

  /** Até a mochila, ou ao bocal da sucção. */
  function voar(
    indiceDaArea: number,
    quantidade: number,
    from: Vector3,
    espera: number,
    golpe: boolean,
  ): void {
    camera.updateMatrixWorld();
    const succao = ferramenta.pegarContinuo();
    const desvio = succao?.tipo === 'air' ? succao.boca : SENSACAO.voando.desvioDaMochila;
    const [x = 0, y = 0, z = 0] = desvio;
    camera.localToWorld(mochila.set(x, y, z));
    voando.lancar(indiceDaArea, quantidade, from, mochila, espera, golpe);
  }

  return {
    lancar(estado: EstadoDoJogo, indiceDaArea: number, quantidade: number, from: Vector3): void {
      // Na pá, o que voa é o torrão.
      if (estado.ferramentas.segurado === 'shovel') return;
      const area = MATERIAIS[indiceDaArea]?.id;
      if (estado.ferramentas.segurado !== 'hook' || !area || !ROLANDO.includes(area)) {
        const garra = estado.ferramentas.segurado === 'grabber';
        voar(
          indiceDaArea,
          quantidade,
          from,
          garra ? SENSACAO.voando.esperaDaGarraEmSegundos : 0,
          ehFerramentaDoGolpe(estado.ferramentas.segurado),
        );
        return;
      }
      const terreno = Math.max(estado.jogador.y, pegarAguaDaPracaEmMetros(estado));
      rolagemDe.set(from.x, terreno, from.z);
      rolagemPara.set(estado.jogador.x, terreno, estado.jogador.z);
      rolando.lancar(area, quantidade, rolagemDe, rolagemPara);
    },
    /** A mochila esvaziando no carrinho: as peças saem da pessoa e caem nele. */
    paraOCarrinho(estado: EstadoDoJogo, indiceDaArea: number, quantidade: number): void {
      const { carrinho, jogador } = estado;
      camera.updateMatrixWorld();
      const [x = 0, y = 0, z = 0] = SENSACAO.voando.desvioDaMochila;
      camera.localToWorld(mochila.set(x, y, z));
      const chao = dadosDe(estado).terreno.alturaEm(carrinho.x, carrinho.z) ?? jogador.y;
      rolagemPara.set(
        carrinho.x,
        chao + SENSACAO.voando.alturaDaQuedaDoCarrinhoEmMetros,
        carrinho.z,
      );
      voando.lancar(indiceDaArea, quantidade, mochila, rolagemPara, 0, false);
    },
    atualizar(dtEmSegundos: number): void {
      voando.atualizar(dtEmSegundos);
      rolando.atualizar(dtEmSegundos);
    },
  };
}
