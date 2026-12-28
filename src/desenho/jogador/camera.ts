// Onde a câmera fica: no jogo, no menu, no final e na abertura.
import { Matrix4, type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { DESENHO_DO_FINAL, FINAL } from '#configuracao/final/cena-final';
import { ABERTURA, CAMERA, ORBITA_DO_MENU } from '#configuracao/jogador/camera';
import { FERRAMENTA_DO_CHAO, FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';
import type { EstadoDoJogo } from '#regras/partida/estado';

const misturar = (from: number, ate: number, alpha: number) => from + (ate - from) * alpha;

/** Câmera nos olhos, entre o passo anterior e o atual. Sem balanço. */
export function aplicarCameraDoJogador(
  camera: PerspectiveCamera,
  { jogador, jogadorAnterior, movimento, ferramentaDoChao, niveis }: EstadoDoJogo,
  alpha: number,
): void {
  const gigante = ferramentaDoChao.equipado && FERRAMENTAS_DO_CHAO[niveis.size]?.tipo === 'machine';
  const elevacao = gigante ? FERRAMENTA_DO_CHAO.gigante.elevacaoDoOlhoEmMetros : 0;
  camera.position.set(
    misturar(jogadorAnterior.x, jogador.x, alpha),
    misturar(jogadorAnterior.y, jogador.y, alpha) +
      CAMERA.alturaDoOlhoEmMetros +
      movimento.desvioDoOlhoEmMetros +
      elevacao,
    misturar(jogadorAnterior.z, jogador.z, alpha),
  );
  camera.rotation.set(
    misturar(jogadorAnterior.inclinacao, jogador.inclinacao, alpha),
    misturar(jogadorAnterior.giro, jogador.giro, alpha),
    0,
    'YXZ',
  );
}

/** O fundo do menu é a própria praça, girando devagar. */
export function aplicarCameraDoMenu(camera: PerspectiveCamera, segundos: number): void {
  const angulo = segundos * ORBITA_DO_MENU.radianosPorSegundo;
  camera.position.set(
    Math.sin(angulo) * ORBITA_DO_MENU.raioEmMetros,
    ORBITA_DO_MENU.alturaEmMetros,
    ORBITA_DO_MENU.zDoCentro + Math.cos(angulo) * ORBITA_DO_MENU.raioEmMetros,
  );
  camera.lookAt(0, ORBITA_DO_MENU.alturaDoAlvoEmMetros, ORBITA_DO_MENU.zDoCentro);
}

const visaoGeral = new Vector3();
const alvoDoOlhar = new Vector3();
const virada = new Matrix4();
const virado = new Quaternion();

const suave = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Leva a câmera da pessoa até `visaoGeral`, na medida do peso: sobe no começo, volta no fim. */
function olharDoAlto(
  camera: PerspectiveCamera,
  alvo: readonly [number, number, number],
  segundos: number,
): void {
  const { subidaEmSegundos, voltaEmSegundos } = DESENHO_DO_FINAL.camera;
  const peso =
    suave(segundos / subidaEmSegundos) * suave((FINAL.raloEmSegundos - segundos) / voltaEmSegundos);
  virada.lookAt(visaoGeral, alvoDoOlhar.set(...alvo), camera.up);
  camera.quaternion.slerp(virado.setFromRotationMatrix(virada), peso);
  camera.position.lerp(visaoGeral, peso);
}

/** Nas cenas de fim, a câmera sobe para mostrar o lugar e depois devolve o controle. */
export function aplicarCameraDoFinal(camera: PerspectiveCamera, estado: EstadoDoJogo): void {
  const { finale: final, regiao, cenaDaRegiaoEmSegundos: cena } = estado;
  if (cena !== null && regiao !== 'plaza') {
    const { de, ate, alvo } = DESENHO_DO_FINAL.cameraDaRegiao[regiao];
    visaoGeral.fromArray(de).lerp(alvoDoOlhar.fromArray(ate), suave(cena / FINAL.raloEmSegundos));
    olharDoAlto(camera, alvo, cena);
  } else if (final.etapa === 'draining') {
    const { position: posicao, alvo } = DESENHO_DO_FINAL.camera;
    visaoGeral.set(...posicao);
    olharDoAlto(camera, alvo, final.segundos);
  }
}

/** Por cima da câmera do jogador, já posta: do alto, e descendo até ela no fim. */
export function aplicarCameraDaAbertura(camera: PerspectiveCamera, segundos: number): void {
  const aoLongo = suave(segundos / ABERTURA.altoEmSegundos);
  const peso =
    1 -
    suave(
      (segundos - ABERTURA.altoEmSegundos) / (ABERTURA.totalEmSegundos - ABERTURA.altoEmSegundos),
    );
  if (peso <= 0) return;
  visaoGeral.set(...ABERTURA.from).lerp(alvoDoOlhar.set(...ABERTURA.to), aoLongo);
  virada.lookAt(visaoGeral, alvoDoOlhar.set(...ABERTURA.alvo), camera.up);
  camera.quaternion.slerp(virado.setFromRotationMatrix(virada), peso);
  camera.position.lerp(visaoGeral, peso);
}

export function definirCampoDeVisao(camera: PerspectiveCamera, campoDeVisaoEmGraus: number): void {
  camera.fov = campoDeVisaoEmGraus;
  camera.updateProjectionMatrix();
}
