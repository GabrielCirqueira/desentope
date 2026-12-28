// As folhas presas no rastelo: um volume que cresce e até 24 folhas por cima, que ao soltar
// rodopiam para a mochila.

import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { DESENHO_DO_RASTELO } from '#configuracao/ferramentas/rastelo/folhas-no-rastelo';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { limitarPedaco, medirModelo } from '#desenho/ferramentas/golpe/longe-da-camera';
import { criarFolhas, parteMisturada } from '#desenho/ferramentas/rastelo/malha-das-folhas';
import {
  euler,
  folhaDoDescanso,
  folhaDoRedemoinho,
  giro,
  matriz,
  meta,
  mochila,
  mostrar,
  posicao,
  raio,
  tamanho,
  voarFolha,
} from '#desenho/ferramentas/rastelo/voo-das-folhas';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { nivelDe } from '#regras/ferramentas/comum/marcos-de-nivel';
import {
  limiteDoRastelo,
  quantidadeDeRastelos,
} from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O ponto do chão embaixo dos dentes do rastelo, como ele aparece na tela. */
function terrenoSobRastelo(estado: EstadoDoJogo, camera: PerspectiveCamera, saida: Vector3): void {
  const [sx, sy] = DESENHO_DO_RASTELO.pontoDaTela;
  camera.updateMatrixWorld();
  raio.set(sx, sy, 0.5).unproject(camera).sub(camera.position);
  const chao = Math.max(estado.jogador.y, pegarAguaDaPracaEmMetros(estado));
  const plano = Math.hypot(raio.x, raio.z) || 1;
  const paraBaixo =
    raio.y < 0 ? ((camera.position.y - chao) / -raio.y) * plano : Number.POSITIVE_INFINITY;
  const metros = Math.min(DESENHO_DO_RASTELO.maximoEmMetros, paraBaixo);
  saida.set(
    camera.position.x + (raio.x / plano) * metros,
    0,
    camera.position.z + (raio.z / plano) * metros,
  );
  // Com a praça alagada, as folhas boiam.
  const terreno = dadosDe(estado).terreno.alturaEm(saida.x, saida.z) ?? chao;
  saida.y =
    Math.max(terreno, pegarAguaDaPracaEmMetros(estado)) + DESENHO_DO_RASTELO.elevacaoEmMetros;
}

/** O amontoado vai atrás do rastelo com um pouco de atraso. */
function seguir(
  camera: PerspectiveCamera,
  centro: Vector3,
  estado: EstadoDoJogo,
  dtEmSegundos: number,
  fresco: boolean,
): void {
  terrenoSobRastelo(estado, camera, meta);
  if (fresco) centro.copy(meta);
  else centro.lerp(meta, 1 - Math.exp(-dtEmSegundos / DESENHO_DO_RASTELO.atrasoEmSegundos));
}

/** O monte que se forma quando o rastelo enche, escondido. */
function criarAmontoado(cena: Scene, modelos: AcervoDeModelos) {
  const amontoado = modelos.pegarModelo(DESENHO_DO_RASTELO.modeloDoAmontoado).clone();
  amontoado.visible = false;
  cena.add(amontoado);
  return amontoado;
}

/** Onde as folhas soltas vão parar. */
function mirarNaMochila(camera: PerspectiveCamera): void {
  const [x = 0, y = 0, z = 0] = SENSACAO.voando.desvioDaMochila;
  camera.updateMatrixWorld();
  camera.localToWorld(mochila.set(x, y, z));
}

export function criarAmontoadoDoRastelo(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
) {
  const folhas = criarFolhas(cena, modelos, DESENHO_DO_RASTELO.modeloDaFolha);
  const garrafas = criarFolhas(cena, modelos, DESENHO_DO_RASTELO.modeloDaGarrafa);
  const amontoado = criarAmontoado(cena, modelos);
  const centro = new Vector3();
  let mostrado = 0;
  let enchimento = 0;
  let voando = 0;
  let tempo = 0;
  let rodopiando = false;
  let parteDaMistura = 0;
  let decorrido: number = DESENHO_DO_RASTELO.vooEmSegundos;

  const medidaDaFolha = medirModelo(modelos.pegarModelo(DESENHO_DO_RASTELO.modeloDaFolha));
  const desenhar = (quantidade: number, noVoo: boolean): void => {
    let simples = 0;
    let misturado = 0;
    for (let i = 0; i < quantidade; i++) {
      if (rodopiando) folhaDoRedemoinho(i, centro, tempo);
      else folhaDoDescanso(i, centro, enchimento);
      if (noVoo) {
        voarFolha(i, decorrido);
        limitarPedaco(posicao, tamanho, medidaDaFolha, camera);
      }
      matriz.compose(posicao, giro.setFromEuler(euler), tamanho);
      // Garrafas e papéis aparecem no meio das folhas, na mesma proporção.
      if (i < quantidade * parteDaMistura) garrafas?.setMatrixAt(misturado++, matriz);
      else folhas?.setMatrixAt(simples++, matriz);
    }
    mostrar(folhas, simples);
    mostrar(garrafas, misturado);
  };

  return {
    /** Onde está o amontoado. */
    centro,
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'rasteloSolto') return;
      voando = Math.min(mostrado, evento.guardado);
      decorrido = 0;
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      const quantidade = Math.min(DESENHO_DO_RASTELO.folhasMaximas, quantidadeDeRastelos(estado));
      const desejado = quantidade > 0 ? quantidadeDeRastelos(estado) / limiteDoRastelo(estado) : 0;
      if (quantidade > 0) seguir(camera, centro, estado, dtEmSegundos, mostrado === 0);
      mostrado = quantidade;
      tempo += dtEmSegundos;
      rodopiando = nivelDe(estado, 'rake') >= DESENHO_DO_RASTELO.redemoinho.deNivel;
      // Ao soltar, o que voa é o que estava preso.
      if (quantidade > 0) parteDaMistura = parteMisturada(estado);
      enchimento +=
        (desejado - enchimento) *
        (1 - Math.exp(-dtEmSegundos / DESENHO_DO_RASTELO.crescimentoDoAmontoadoEmSegundos));
      amontoado.visible = enchimento > 0.02;
      amontoado.position.copy(centro);
      amontoado.scale.setScalar(Math.max(enchimento, 0.01) * DESENHO_DO_RASTELO.escalaDoAmontoado);
      decorrido += dtEmSegundos;
      const noVoo = quantidade === 0 && decorrido < DESENHO_DO_RASTELO.vooEmSegundos;
      if (noVoo) mirarNaMochila(camera);
      desenhar(noVoo ? voando : quantidade, noVoo);
    },
  };
}
