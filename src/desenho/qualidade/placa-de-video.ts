// Descobre o nome da placa de vídeo.
import { QUALIDADE } from '#configuracao/qualidade/niveis';

/** Nome da placa que o navegador está usando de verdade, ou null se ele não diz. */
export function lerNomeDaPlaca(
  contexto: WebGLRenderingContext | WebGL2RenderingContext,
): string | null {
  const dados = contexto.getExtension('WEBGL_debug_renderer_info');
  if (!dados) return null;
  const nome: unknown = contexto.getParameter(dados.UNMASKED_RENDERER_WEBGL);
  return typeof nome === 'string' ? nome : null;
}

/** Desenho por software: o processador faz o trabalho da placa de vídeo. */
export function ehDesenhistaDoPrograma(nome: string | null): boolean {
  if (nome === null) return false;
  const baixo = nome.toLowerCase();
  return QUALIDADE.nomesDaDesenhistaDoPrograma.some((parte) => baixo.includes(parte));
}

/** Lê o nome da placa com um contexto descartável, antes de criar o desenho do jogo. */
export function sondarNomeDaPlaca(): string | null {
  const canvas = document.createElement('canvas');
  const contexto = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
  if (!contexto) return null;
  const nome = lerNomeDaPlaca(contexto);
  contexto.getExtension('WEBGL_lose_context')?.loseContext();
  return nome;
}
