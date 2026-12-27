// O material de tudo que é feito de lama (o manto, a onda e os torrões): a mesma luz e a mesma cor.
import { type IUniform, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import { UNIFORMES_DO_ESTILO } from '#desenho/ambiente/materiais/luz-em-faixas';
import { pegarTexturaDoDetalhe } from '#desenho/ambiente/materiais/textura-de-detalhe';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';

export interface PecasDoMaterial {
  vertice: string;
  fragmento: string;
  valores: Record<string, IUniform>;
}

export function criarMaterialDaLama(
  leve: boolean,
  modelos: AcervoDeModelos,
  { vertice, fragmento, valores }: PecasDoMaterial,
): ShaderMaterial {
  const material = new ShaderMaterial({
    lights: true,
    fog: true,
    // A mesma marca dos modelos detalhados: liga a sombra macia e o brilho.
    defines: leve ? {} : { USE_COLOR_ALPHA: '' },
    vertexShader: vertice,
    fragmentShader: fragmento,
    uniforms: UniformsUtils.merge([UniformsLib.lights, UniformsLib.fog]),
  });
  Object.assign(
    material.uniforms,
    { uDetail: { value: pegarTexturaDoDetalhe() } },
    valores,
    modelos.luzDoChao,
    UNIFORMES_DO_LODO,
    UNIFORMES_DO_ESTILO,
  );
  return material;
}
