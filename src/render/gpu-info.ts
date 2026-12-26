import { QUALITY } from '#configuracao/qualidade/niveis';

/** Nome da placa que o navegador está usando de verdade, ou null se ele não diz. */
export function readGpuName(
  context: WebGLRenderingContext | WebGL2RenderingContext,
): string | null {
  const info = context.getExtension('WEBGL_debug_renderer_info');
  if (!info) return null;
  const name: unknown = context.getParameter(info.UNMASKED_RENDERER_WEBGL);
  return typeof name === 'string' ? name : null;
}

/** Desenho por software: o processador faz o trabalho da placa de vídeo. */
export function isSoftwareRenderer(name: string | null): boolean {
  if (name === null) return false;
  const lower = name.toLowerCase();
  return QUALITY.softwareRendererNames.some((part) => lower.includes(part));
}

/** Lê o nome da placa com um contexto descartável, antes de criar o desenho do jogo. */
export function probeGpuName(): string | null {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
  if (!context) return null;
  const name = readGpuName(context);
  context.getExtension('WEBGL_lose_context')?.loseContext();
  return name;
}
