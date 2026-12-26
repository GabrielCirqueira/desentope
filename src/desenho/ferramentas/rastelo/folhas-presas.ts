// As folhas presas no rastelo: um volume que cresce e até 24 folhas por cima, que ao soltar
// rodopiam para a mochila.
import {
  Euler,
  InstancedMesh,
  Matrix4,
  Mesh,
  type Object3D,
  type PerspectiveCamera,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { DESENHO_DO_RASTELO } from '#configuracao/ferramentas/rastelo/folhas-no-rastelo';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { nivelDe } from '#regras/ferramentas/comum/marcos-de-nivel';
import { limiteDoRastelo, quantidadeDeRastelos } from '#regras/ferramentas/rastelo/rastelo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const raio = new Vector3();
const meta = new Vector3();
const mochila = new Vector3();
const posicao = new Vector3();
const tamanho = new Vector3();
const euler = new Euler();
const giro = new Quaternion();
const matriz = new Matrix4();

/** O ponto do chão embaixo dos dentes do rastelo, como ele aparece na tela. */
function terrenoSobRastelo(
  estado: EstadoDoJogo,
  camera: PerspectiveCamera,
  paraFora: Vector3,
): void {
  const [sx, sy] = DESENHO_DO_RASTELO.pontoDaTela;
  camera.updateMatrixWorld();
  raio.set(sx, sy, 0.5).unproject(camera).sub(camera.position);
  const chao = Math.max(estado.jogador.y, pegarAguaDaPracaEmMetros(estado));
  const plano = Math.hypot(raio.x, raio.z) || 1;
  const paraBaixo =
    raio.y < 0 ? ((camera.position.y - chao) / -raio.y) * plano : Number.POSITIVE_INFINITY;
  const metros = Math.min(DESENHO_DO_RASTELO.maximoEmMetros, paraBaixo);
  paraFora.set(
    camera.position.x + (raio.x / plano) * metros,
    0,
    camera.position.z + (raio.z / plano) * metros,
  );
  // Com a praça alagada, as folhas boiam.
  const terreno = dadosDe(estado).terreno.alturaEm(paraFora.x, paraFora.z) ?? chao;
  paraFora.y =
    Math.max(terreno, pegarAguaDaPracaEmMetros(estado)) + DESENHO_DO_RASTELO.elevacaoEmMetros;
}

function primeiraMalha(origem: Object3D): Mesh | null {
  let achado: Mesh | null = null;
  origem.traverse((filho) => {
    if (!achado && filho instanceof Mesh) achado = filho;
  });
  return achado;
}

function criarFolhas(
  cena: Scene,
  modelos: AcervoDeModelos,
  nome: NomeDoModelo,
): InstancedMesh | null {
  const origem = primeiraMalha(modelos.pegarModelo(nome));
  if (!origem) return null;
  const malha = new InstancedMesh(
    origem.geometry,
    origem.material,
    DESENHO_DO_RASTELO.folhasMaximas,
  );
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  return malha;
}

/** A folha de número `index` no monte: em espiral, as de dentro mais altas. */
function folhaDoDescanso(indice: number, centro: Vector3, enchimento: number): void {
  const parte = Math.sqrt((indice + 0.5) / DESENHO_DO_RASTELO.folhasMaximas);
  const angulo = indice * DESENHO_DO_RASTELO.anguloDouradoEmRadianos;
  const raio = parte * DESENHO_DO_RASTELO.espalhamentoEmMetros * (0.5 + 0.5 * enchimento);
  posicao.set(
    centro.x + Math.cos(angulo) * raio,
    centro.y + (1 - parte) * DESENHO_DO_RASTELO.pilhaEmMetros * enchimento,
    centro.z + Math.sin(angulo) * raio,
  );
  euler.set(Math.sin(indice * 3.1) * 0.5, angulo, Math.cos(indice * 1.7) * 0.5);
  tamanho.setScalar(DESENHO_DO_RASTELO.escalaDaFolha);
}

/** Nível 10: o monte vira redemoinho, um funil que gira em cima do rastelo. */
function folhaDoRedemoinho(indice: number, centro: Vector3, tempo: number): void {
  const { alturaEmMetros, voltasPorSegundo, peEmMetros, topoEmMetros, subidaEmSegundos } =
    DESENHO_DO_RASTELO.redemoinho;
  const parte = ((indice + 0.5) / DESENHO_DO_RASTELO.folhasMaximas + tempo / subidaEmSegundos) % 1;
  const angulo =
    indice * DESENHO_DO_RASTELO.anguloDouradoEmRadianos + tempo * voltasPorSegundo * 2 * Math.PI;
  const raio = peEmMetros + (topoEmMetros - peEmMetros) * parte;
  posicao.set(
    centro.x + Math.cos(angulo) * raio,
    centro.y + parte * alturaEmMetros,
    centro.z + Math.sin(angulo) * raio,
  );
  euler.set(angulo, angulo * 0.7, indice);
  tamanho.setScalar(DESENHO_DO_RASTELO.escalaDaFolha);
}

/** A mesma folha voando: sobe rodopiando e some na mochila. */
function voarFolha(indice: number, decorrido: number): void {
  const escalonar =
    (indice / DESENHO_DO_RASTELO.folhasMaximas) * DESENHO_DO_RASTELO.parteDoEscalonarDoVoo;
  const parte = decorrido / DESENHO_DO_RASTELO.vooEmSegundos;
  const t = Math.min(
    1,
    Math.max(0, (parte - escalonar) / (1 - DESENHO_DO_RASTELO.parteDoEscalonarDoVoo)),
  );
  const redemoinho = Math.sin(Math.PI * t) * DESENHO_DO_RASTELO.redemoinhoEmMetros;
  const angulo =
    indice * DESENHO_DO_RASTELO.anguloDouradoEmRadianos +
    t * DESENHO_DO_RASTELO.voltasDoRedemoinho * 2 * Math.PI;
  posicao.lerp(mochila, t * t);
  posicao.x += Math.cos(angulo) * redemoinho;
  posicao.z += Math.sin(angulo) * redemoinho;
  posicao.y += Math.sin(Math.PI * t) * DESENHO_DO_RASTELO.arcoDoVooEmMetros;
  euler.x += t * DESENHO_DO_RASTELO.rodopioEmRadianos;
  euler.y += t * DESENHO_DO_RASTELO.rodopioEmRadianos;
  const escala = DESENHO_DO_RASTELO.escalaDaFolha * (1 + (DESENHO_DO_RASTELO.escalaFinal - 1) * t);
  tamanho.setScalar(t >= 1 ? 0 : escala);
}

function mostrar(malha: InstancedMesh | null, quantia: number): void {
  if (!malha) return;
  malha.visible = quantia > 0;
  malha.count = quantia;
  malha.instanceMatrix.needsUpdate = true;
}

/** Quanto da carga não é folha, de 0 a 1. */
function parteMisturada(estado: EstadoDoJogo): number {
  const total = quantidadeDeRastelos(estado);
  if (total === 0) return 0;
  let misturado = 0;
  for (const [area, quantidade] of estado.cargaDoRastelo.pecas.entries())
    if (dadosDe(estado).areas[area]?.id !== 'leaves') misturado += quantidade;
  return misturado / total;
}

export function criarAmontoadoDoRastelo(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
) {
  const folhas = criarFolhas(cena, modelos, DESENHO_DO_RASTELO.modeloDaFolha);
  const garrafas = criarFolhas(cena, modelos, DESENHO_DO_RASTELO.modeloDaGarrafa);
  const amontoado = modelos.pegarModelo(DESENHO_DO_RASTELO.modeloDoAmontoado).clone();
  amontoado.visible = false;
  cena.add(amontoado);
  const centro = new Vector3();
  let mostrado = 0;
  let enchimento = 0;
  let voando = 0;
  let tempo = 0;
  let rodopiando = false;
  let parteDaMistura = 0;
  let decorrido: number = DESENHO_DO_RASTELO.vooEmSegundos;

  const desenhar = (quantidade: number, noVoo: boolean): void => {
    let simples = 0;
    let misturado = 0;
    for (let i = 0; i < quantidade; i++) {
      if (rodopiando) folhaDoRedemoinho(i, centro, tempo);
      else folhaDoDescanso(i, centro, enchimento);
      if (noVoo) voarFolha(i, decorrido);
      matriz.compose(posicao, giro.setFromEuler(euler), tamanho);
      // Garrafas e papéis aparecem no meio das folhas, na mesma proporção.
      if (i < quantidade * parteDaMistura) garrafas?.setMatrixAt(misturado++, matriz);
      else folhas?.setMatrixAt(simples++, matriz);
    }
    mostrar(folhas, simples);
    mostrar(garrafas, misturado);
  };

  const seguir = (estado: EstadoDoJogo, dtEmSegundos: number, fresco: boolean): void => {
    terrenoSobRastelo(estado, camera, meta);
    if (fresco) centro.copy(meta);
    else centro.lerp(meta, 1 - Math.exp(-dtEmSegundos / DESENHO_DO_RASTELO.atrasoEmSegundos));
  };

  return {
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'rasteloSolto') return;
      voando = Math.min(mostrado, evento.guardado);
      decorrido = 0;
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      const quantidade = Math.min(DESENHO_DO_RASTELO.folhasMaximas, quantidadeDeRastelos(estado));
      const desejado = quantidade > 0 ? quantidadeDeRastelos(estado) / limiteDoRastelo(estado) : 0;
      if (quantidade > 0) seguir(estado, dtEmSegundos, mostrado === 0);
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
      if (noVoo) {
        const [x = 0, y = 0, z = 0] = SENSACAO.voando.desvioDaMochila;
        camera.updateMatrixWorld();
        camera.localToWorld(mochila.set(x, y, z));
      }
      desenhar(noVoo ? voando : quantidade, noVoo);
    },
  };
}
