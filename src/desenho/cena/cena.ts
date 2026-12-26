import { Color, type Object3D, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { LIGHTING } from '#configuracao/ambiente/luz-fixa';
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { CAMERA } from '#configuracao/jogador/camera';
import { LAYERS } from '#configuracao/lixo/resistencia';
import { PLANTING } from '#configuracao/parque/plantio';
import { PARK_WARMTH } from '#configuracao/parque/vida-do-parque';
import { DRAW } from '#configuracao/qualidade/distancia-de-desenho';
import type { QualityPreset } from '#configuracao/qualidade/niveis';
import { getLowArea, PLAZA_BASE } from '#configuracao/regioes/mapa';
import { REGION_IDS, REGION_VIEW, type RegionId } from '#configuracao/regioes/regioes';
import { createWaterView } from '#desenho/agua/agua';
import { addSky } from '#desenho/ambiente/ceu/ceu';
import { addSkyline } from '#desenho/ambiente/ceu/cidade-ao-longe';
import { createWeatherView } from '#desenho/ambiente/clima';
import { addLights } from '#desenho/ambiente/luzes';
import { fitRenderer } from '#desenho/cena/desenhista';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import {
  createBigObjects,
  createCleaning,
  createEnding,
  createMoneyView,
  createRares,
  createRevival,
} from '#desenho/cena/partes-da-cena';
import { warmUp } from '#desenho/cena/primeiro-desenho';
import { getSwirl } from '#desenho/efeitos/redemoinho';
import { createCartView } from '#desenho/feira/carrinho';
import { createToolView, type ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { createHandTool } from '#desenho/ferramentas/comum/modelo-na-mao';
import { type Comparison, captureComparison } from '#desenho/final/antes-e-depois';
import { createTargetsHost } from '#desenho/lixo/alvos/alvos-da-regiao';
import { createImpacts } from '#desenho/lixo/montes/impactos';
import { createPullEffects } from '#desenho/lixo/pecas/efeitos-da-puxada';
import { parkPlantShare } from '#desenho/parque/vida-do-parque';
import { setGlow } from '#desenho/qualidade/reduzir-brilhos';
import { addPlaza } from '#desenho/reabertura/reabertura';
import type { RegionHost } from '#desenho/regioes/regiao-atual';
import { createRegionHost } from '#desenho/regioes/regiao-atual';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { getCleanPercent, getRemainingPieces, getTotalPieces } from '#regras/partida/progresso';
import { regionLowArea } from '#regras/regioes/dados-da-regiao';

export interface SceneView {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  render(): void;
  /** Lê o estado e acerta o que se move. `waterOverride` é o atalho de desenvolvimento. */
  update(state: GameState, frameSeconds: number, waterOverride?: number): void;
  /** Resposta visual a um evento das regras. */
  react(event: GameEvent, state: GameState): void;
  /** Depois de posicionar a câmera no quadro. */
  shake(frameSeconds: number): void;
  setShakeScale(scale: number): void;
  /** 1 é o normal; menos, com "reduzir brilhos". */
  setGlowScale(scale: number): void;
  setToolVisible(visible: boolean): void;
  /** A mão se desloca do lugar de sempre, em metros, no espaço dos olhos. */
  setHandSway(x: number, y: number, z: number): void;
  /** O botão de puxar está segurado. */
  setPulling(held: boolean): void;
  /** A sombra só é refeita quando algo grande muda. */
  invalidateShadows(): void;
  /** O texto do placar na fachada: quem chama traduz. */
  setScoreboard(text: string): void;
  /** As duas imagens do antes e depois. */
  compare(state: GameState): Comparison;
  /** O antes e depois das três regiões, para a tela final. */
  compareCity(state: GameState): Promise<RegionComparison[]>;
  /** Carrega o que a região pede, antes de a pessoa entrar nela. */
  prepareRegion(region: RegionId): Promise<void>;
}

export interface RegionComparison {
  region: RegionId;
  images: Comparison;
}

/** As fotos do antes e depois: da região em que se está, ou das três. */
function createPhotos(
  renderer: WebGLRenderer,
  scene: Scene,
  sky: ReturnType<typeof createSkyAndWater>,
  regions: RegionHost,
) {
  const compare = (state: GameState): Comparison => {
    const setWater = (meters: number): void => sky.update(state, 0, meters);
    return captureComparison(renderer, scene, setWater, sky.reflect, state.region);
  };
  return {
    compare,
    async compareCity(state: GameState): Promise<RegionComparison[]> {
      // Carrega tudo antes: depois as fotos saem de uma vez, sem um quadro no meio.
      await Promise.all(REGION_IDS.map((id) => regions.prepare(id)));
      const shots = REGION_IDS.map((region) => {
        regions.show(region);
        const there = { ...state, ...state.regionSlots[region], region };
        regions.update(there, 0);
        return { region, images: compare(there) };
      });
      regions.show(state.region);
      return shots;
    },
  };
}

/** Céu, luzes e água, que mudam juntos conforme a partida anda. */
function createSkyAndWater(
  scene: Scene,
  renderer: WebGLRenderer,
  preset: QualityPreset,
  refreshShadows: () => void,
) {
  const sky = addSky(scene, renderer);
  const { ambient, sun } = addLights(scene, preset.shadowMapSize);
  const sunBase = sun.color.clone();
  const sunWarm = new Color(PARK_WARMTH.sunColor);
  let warmth = 0;
  /** No parque, cada planta feita esquenta a luz do sol; fora dele a luz volta ao normal. */
  const warmPark = (state: GameState, seconds: number): void => {
    const goal = state.region === 'park' ? parkPlantShare(state) * PARK_WARMTH.maxShare : 0;
    const step = PARK_WARMTH.followPerSecond * seconds;
    warmth += Math.max(-step, Math.min(step, goal - warmth));
    sun.color.copy(sunBase).lerp(sunWarm, warmth);
  };
  const water = createWaterView(getLowArea(PLAZA_BASE), sky, renderer, preset.reflection);
  scene.add(water.mesh);
  const weather = createWeatherView({
    scene,
    sky,
    ambient,
    sun,
    water: water.color,
    refreshShadows,
  });
  let waterRegion: RegionId = 'plaza';
  return {
    waterMesh: water.mesh,
    sunDirection: sky.sunDirection,
    reflect: water.reflect,
    update(state: GameState, dtSeconds: number, waterMeters: number): void {
      if (state.region !== waterRegion) {
        waterRegion = state.region;
        water.setArea(regionLowArea(waterRegion));
      }
      sky.tick(dtSeconds);
      warmPark(state, dtSeconds);
      water.update(waterMeters, dtSeconds, sky.sunDirection);
      water.setSwirl(getSwirl(state.finale));
      const total = getTotalPieces();
      const progress =
        state.region === 'plaza'
          ? 1 - getRemainingPieces(state) / total
          : getCleanPercent(state) / 100;
      weather.update(progress, dtSeconds);
    },
  };
}

function followWindowSize(
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  tool: ToolView,
  preset: QualityPreset,
): void {
  const parent = renderer.domElement.parentElement;
  if (!parent) return;
  // Observa o elemento, não a janela: o evento da janela pode chegar antes de o tamanho novo valer.
  new ResizeObserver(() => {
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
    tool.setAspect(camera.aspect);
    fitRenderer(renderer, parent, preset);
  }).observe(parent);
}

function takeOverRenderer(
  renderer: WebGLRenderer,
  tool: ToolView,
  camera: PerspectiveCamera,
): void {
  tool.setAspect(camera.aspect);
  // A sombra só é refeita quando algo grande muda.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  // O mundo e a ferramenta são dois desenhos: limpar e contar fica por nossa conta.
  renderer.autoClear = false;
  renderer.info.autoReset = false;
}

/** A câmera do jogo vê também a camada do que fica fora do reflexo. */
function createCamera({ clientWidth, clientHeight }: HTMLCanvasElement): PerspectiveCamera {
  const aspect = clientWidth / clientHeight;
  const { fovDegrees, nearMeters, farMeters } = CAMERA;
  const camera = new PerspectiveCamera(fovDegrees, aspect, nearMeters, farMeters);
  camera.layers.enable(DRAW.unreflectedLayer);
  return camera;
}

/**
 * A sombra é parada: só se redesenha quando a água ou a área mudam.
 * No nível Leve só prédio e árvore fazem sombra: nada se mexe, e ela não se refaz limpando (F42).
 */
function createShadowRefresh(renderer: WebGLRenderer, follows: boolean) {
  let shadowLayer = -1;
  let shadowWater = 0;
  return (state: GameState): void => {
    const sank = Math.abs(shadowWater - state.waterMeters) > LIGHTING.shadowRefreshMeters;
    if (!follows || (!sank && shadowLayer === state.layerIndex)) return;
    shadowWater = state.waterMeters;
    shadowLayer = state.layerIndex;
    renderer.shadowMap.needsUpdate = true;
  };
}

/** Tudo que a praça pôs na cena some quando a pessoa está em outra região; a água serve à feira também. */
function hostRegions(
  scene: Scene,
  models: ModelStore,
  outside: ReadonlySet<Object3D>,
  _water: Object3D,
) {
  const plaza = scene.children.filter((object) => !outside.has(object));
  return createRegionHost(scene, models, plaza);
}

/** O que acompanha quem limpa não é da praça: continua visível na feira e no parque. */
function addEverywhere(scene: Scene, outside: Set<Object3D>): Scene {
  const everywhere = new Scene();
  scene.add(everywhere);
  outside.add(everywhere);
  return everywhere;
}

/** Os ajustes que as opções e as telas fazem na cena; nada aqui lê o estado. */
function createControls(
  scene: Scene,
  renderer: WebGLRenderer,
  parts: {
    effects: ReturnType<typeof createPullEffects>;
    impacts: ReturnType<typeof createImpacts>;
    tool: ToolView;
    cleaning: ReturnType<typeof createCleaning>;
  },
) {
  const { effects, impacts, tool, cleaning } = parts;
  return {
    setGlowScale(scale: number) {
      setGlow(scene, scale);
    },
    setShakeScale(scale: number) {
      effects.setShakeScale(scale);
      impacts.setShakeScale(scale);
    },
    setToolVisible(visible: boolean) {
      tool.setVisible(visible);
      cleaning.setToolVisible(visible);
    },
    setHandSway: tool.setSway,
    setPulling: tool.setPulling,
    setScoreboard: cleaning.setScoreboard,
    invalidateShadows() {
      renderer.shadowMap.needsUpdate = true;
    },
  };
}

export function createSceneView(
  renderer: WebGLRenderer,
  models: ModelStore,
  preset: QualityPreset,
): SceneView {
  const scene = new Scene();
  const camera = createCamera(renderer.domElement);
  const sky = createSkyAndWater(scene, renderer, preset, () => {
    renderer.shadowMap.needsUpdate = true;
  });
  const cart = createCartView(scene, models);
  const money = createMoneyView(scene, camera, models);
  const outside = new Set(scene.children);
  const reopening = addPlaza(scene, models);
  addSkyline(scene);
  const targets = createTargetsHost(scene, models, preset);
  const revival = createRevival(scene);
  const everywhere = addEverywhere(scene, outside);
  const cleaning = createCleaning(scene, everywhere, camera, models);
  const tool = createToolView(models);
  takeOverRenderer(renderer, tool, camera);
  let overview = false; // câmera no alto: sem a ferramenta na mão
  const refreshShadow = createShadowRefresh(renderer, preset.detailShadows);
  const impacts = createImpacts(everywhere, models);
  const effects = createPullEffects(everywhere, camera, models, tool, LAYERS.length);
  const updateHand = createHandTool(tool);
  const bigObjects = createBigObjects(everywhere, models, impacts, effects);
  const rares = createRares(scene, camera, models);
  const finale = createEnding(scene, everywhere, models);
  followWindowSize(renderer, camera, tool, preset);
  const regions = hostRegions(scene, models, outside, sky.waterMesh);
  warmUp(renderer, scene, camera);
  renderer.shadowMap.needsUpdate = true;
  return {
    scene,
    camera,
    ...createPhotos(renderer, scene, sky, regions),
    render() {
      renderer.info.reset();
      if (!overview) sky.reflect(scene, camera);
      renderer.clear();
      renderer.render(scene, camera);
      if (!overview) tool.render(renderer);
    },
    prepareRegion: regions.prepare,
    update(state, frameSeconds, waterOverride) {
      regions.show(state.region);
      regions.update(state, frameSeconds);
      cart.update(state, frameSeconds);
      if (impacts.holds(frameSeconds)) return;
      const water = impacts.waterMeters(state, frameSeconds, waterOverride);
      sky.update(state, frameSeconds, water);
      const wet =
        state.region === 'park' || water <= LOOK.water.visibleAboveMeters
          ? REGION_VIEW.dryWaterMeters
          : water;
      models.updateSurfaces(frameSeconds, wet, sky.sunDirection);
      updateHand(state);
      tool.update(frameSeconds);
      targets.update(state, camera, water, frameSeconds);
      revival.update(state, frameSeconds);
      reopening.update(state, frameSeconds);
      cleaning.update(state, frameSeconds);
      rares.update(state, frameSeconds);
      finale.update(state, frameSeconds);
      overview = state.finale.stage === 'draining';
      effects.follow(state);
      effects.update(frameSeconds);
      bigObjects.update(frameSeconds);
      money.update(state, frameSeconds);
      impacts.update(state, water, frameSeconds);
      refreshShadow(state);
    },
    react(event, state) {
      rares.react(event, effects.burst);
      revival.react(event, state);
      reopening.react(event, state);
      targets.react(event, state);
      bigObjects.react(event, state);
      effects.react(event, state);
      impacts.react(event, state);
      money.react(event, state);
      finale.react(event);
      // Cada batida da pá no plantio mexe a mão.
      if (event.type === 'plantStrike') tool.kick(PLANTING.strikesPerSecond);
    },
    shake: effects.shake,
    ...createControls(scene, renderer, { effects, impacts, tool, cleaning }),
  };
}
