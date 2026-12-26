// A textura de detalhe fino, feita no carregamento.
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
  UnsignedByteType,
} from 'three';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

/** Lado da grade de sorteios. As frequências abaixo cabem nela, e a imagem se repete sem emenda. */
const GRADE = 32;
/** Placas de piso por lado da imagem. */
const PLACAS = 8;

function gradeDoSorteio(): Float32Array {
  const valores = new Float32Array(GRADE * GRADE * 3);
  let semente = 5;
  for (let i = 0; i < valores.length; i++) {
    semente = (semente * 16807) % 2147483647;
    valores[i] = semente / 2147483647;
  }
  return valores;
}

type Ruido = (x: number, y: number, periodo: number, area: number) => number;

/** Ruído suave que se repete a cada `period` casas. */
function ruidoDoValor(sorteio: Float32Array): Ruido {
  return (x, y, periodo, area) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const f = x - i;
    const g = y - j;
    const u = f * f * (3 - 2 * f);
    const v = g * g * (3 - 2 * g);
    const lugar = (a: number, b: number): number =>
      sorteio[(b % periodo) * GRADE + (a % periodo) + area * GRADE * GRADE] ?? 0;
    return (
      (lugar(i, j) * (1 - u) + lugar(i + 1, j) * u) * (1 - v) +
      (lugar(i, j + 1) * (1 - u) + lugar(i + 1, j + 1) * u) * v
    );
  };
}

/** Vermelho: a placa de piso, com o tom dela, a junta e o grão. */
function placa(sorteio: Float32Array, x: number, y: number, tamanho: number): number {
  const u = x / tamanho;
  const v = y / tamanho;
  const linha = Math.floor(v * PLACAS);
  const desviado = u * PLACAS + (linha % 2) * 0.5;
  const fx = desviado - Math.floor(desviado);
  const fy = v * PLACAS - linha;
  const tom = sorteio[(linha * GRADE + (Math.floor(desviado) % PLACAS)) % (GRADE * GRADE)] ?? 0;
  const grao = sorteio[GRADE * GRADE + ((x * 7 + y * 131) % (GRADE * GRADE))] ?? 0;
  const borda = (Math.min(fx, 1 - fx, fy, 1 - fy) * tamanho) / PLACAS;
  const junta = borda < 1 ? 0.66 : borda < 2 ? 0.86 : 1;
  return (0.8 + (tom - 0.5) * 0.17 + (grao - 0.5) * 0.05) * junta;
}

/** Verde: manchas grandes, em quatro tamanhos somados. */
function mancha(ruido: Ruido, u: number, v: number): number {
  let soma = 0;
  let peso = 0.5;
  for (let oitava = 0; oitava < 4; oitava++) {
    const casas = 4 << oitava;
    soma += peso * ruido(u * casas, v * casas, Math.min(casas, GRADE), oitava % 3);
    peso *= 0.5;
  }
  return soma * 1.05;
}

/**
 * Placas, manchas e grão numa imagem só, feita na abertura: ler uma vez por pixel custa muito menos
 * que calcular o ruído ali. Azul e alfa são dois ruídos para a borda molhada e a parede.
 */
function criarTexturaDoDetalhe(): DataTexture {
  const tamanho = OLHAR.superficie.tamanhoDoDetalheEmPixels;
  const sorteio = gradeDoSorteio();
  const ruido = ruidoDoValor(sorteio);
  const dados = new Uint8Array(tamanho * tamanho * 4);
  const byte = (valor: number): number => Math.round(Math.min(1, valor) * 255);
  for (let y = 0; y < tamanho; y++) {
    for (let x = 0; x < tamanho; x++) {
      const k = (y * tamanho + x) * 4;
      const u = x / tamanho;
      const v = y / tamanho;
      dados[k] = byte(placa(sorteio, x, y, tamanho));
      dados[k + 1] = byte(mancha(ruido, u, v));
      dados[k + 2] = byte(ruido(u * 16, v * 16, 16, 1));
      dados[k + 3] = byte(ruido(u * GRADE, v * GRADE, GRADE, 2));
    }
  }
  const textura = new DataTexture(dados, tamanho, tamanho, RGBAFormat, UnsignedByteType);
  textura.wrapS = RepeatWrapping;
  textura.wrapT = RepeatWrapping;
  textura.magFilter = LinearFilter;
  textura.minFilter = LinearMipmapLinearFilter;
  textura.generateMipmaps = true;
  textura.anisotropy = OLHAR.superficie.anisotropyDoDetalhe;
  textura.needsUpdate = true;
  return textura;
}

let compartilhado: DataTexture | null = null;

/** A mesma imagem serve o piso, a parede e a água. Fica até fechar o jogo, como a de ruído. */
export function pegarTexturaDoDetalhe(): DataTexture {
  compartilhado ??= criarTexturaDoDetalhe();
  return compartilhado;
}
