// Os fogos da festa.
import {
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  type Scene,
  SphereGeometry,
} from 'three';
import { FOGOS } from '#configuracao/final/cena-final';
import { REABERTURA } from '#configuracao/lixo/area-quase-limpa';
import { FESTA } from '#configuracao/moradores/moradores';
import { CONSERTOS } from '#configuracao/reabertura/consertos';

const fonte = CONSERTOS[FESTA.consertoDaFonte] ?? REABERTURA.fountain;
const provisorio = new Object3D();
const cor = new Color();
/** O ângulo de ouro espalha as fagulhas sem sorteio. */
const DOURADO = 2.399963;

/** Rajadas no céu, uma depois da outra: cada fagulha é uma conta, nada é guardado. */
export function criarFogos(cena: Scene) {
  const { estouros, faiscas, cores } = FOGOS;
  const malha = new InstancedMesh(
    new SphereGeometry(FOGOS.faiscaEmMetros, 5, 3),
    new MeshBasicMaterial({ fog: false }),
    estouros * faiscas,
  );
  for (let i = 0; i < estouros * faiscas; i++) {
    malha.setColorAt(i, cor.set(cores[Math.floor(i / faiscas) % cores.length] ?? 0xffffff));
  }
  malha.visible = false;
  malha.frustumCulled = false;
  cena.add(malha);
  let tempo = 0;
  let esquerda = 0;

  const colocar = (estouro: number, faisca: number): void => {
    const lugar = tempo - (estouro * FOGOS.estouroEmSegundos) / estouros;
    const parte = (lugar % FOGOS.estouroEmSegundos) / FOGOS.estouroEmSegundos;
    const paraCima = 1 - (2 * (faisca + 0.5)) / faiscas;
    const emVolta = faisca * DOURADO;
    const anel = Math.sqrt(1 - paraCima * paraCima);
    const alcance = FOGOS.raioEmMetros * Math.sqrt(Math.max(0, parte));
    const lado = Math.cos(estouro * DOURADO) * FOGOS.espalhamentoEmMetros;
    provisorio.position.set(
      fonte.x + lado + Math.cos(emVolta) * anel * alcance,
      FOGOS.alturaEmMetros +
        (estouro % 3) * 2 +
        paraCima * alcance -
        parte * parte * FOGOS.quedaEmMetros,
      fonte.z +
        Math.sin(estouro * DOURADO) * FOGOS.espalhamentoEmMetros * 0.5 +
        Math.sin(emVolta) * anel * alcance,
    );
    // Some encolhendo; antes da vez dela a rajada não aparece.
    provisorio.scale.setScalar(lugar < 0 ? 0 : 1 - parte * parte);
    provisorio.updateMatrix();
    malha.setMatrixAt(estouro * faiscas + faisca, provisorio.matrix);
  };

  return {
    comecar(segundos: number): void {
      tempo = 0;
      esquerda = segundos;
      malha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (!malha.visible) return;
      tempo += dtEmSegundos;
      esquerda -= dtEmSegundos;
      malha.visible = esquerda > 0;
      for (let b = 0; b < estouros; b++) for (let i = 0; i < faiscas; i++) colocar(b, i);
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
