// A mancha: óleo, limo ou ferrugem, que encolhe ao ser lavada.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { LAVAGEM } from '#configuracao/lixo/tipos-de-alvo';
import { MANCHA } from '#configuracao/lodo/manchas';
import { glsl } from '#desenho/ambiente/materiais/trechos-do-sombreador';
import { lavarProgresso } from '#regras/ferramentas/mangueira/lavar';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { type DadosDaRegiao, dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** O que cada modelo de sujeira é: 1 óleo, 2 limo, 3 ferrugem. O mato fica com a cor dele. */
const TIPO_DA_MANCHA: Partial<Record<NomeDoModelo, number>> = {
  'oil-stain': 1,
  puddle: 1,
  'moss-patch': 2,
  'mud-splat-a': 3,
  'mud-splat-b': 3,
  'mud-splat-c': 3,
};

/** O que ligar no material de um modelo de sujeira. */
export const definirMancha = (nome: NomeDoModelo): Record<string, number> => {
  const tipo = TIPO_DA_MANCHA[nome];
  return tipo === undefined ? {} : { MANCHA: tipo };
};

/** Óleo, limo e ferrugem são pintados no piso; o mato tem folhas. */
export const ehPintura = (nome: NomeDoModelo): boolean => TIPO_DA_MANCHA[nome] !== undefined;

/** A cor e a borda de cada mancha: nenhuma parece lodo, nem em preto e branco. */
export const COR_DA_MANCHA = /* glsl */ `
#ifdef MANCHA
// O ruído é do piso, e não da mancha: encolhendo, ela perde a beirada e o desenho fica parado.
float blot = texture2D(uDetail, vW.xz * .45).b, speck = texture2D(uDetail, vW.xz * 1.7).g;
float noCentro = length(vNaMancha) + (blot - .5) * ${glsl(MANCHA.bordaComida)} + (speck - .5) * .22;
// Respingos soltos em volta.
bool pingo = noCentro > .62 && noCentro < .86 && speck > .66;
if (noCentro > .62 && !pingo) discard;
float beirada = pingo ? .5 : smoothstep(.62, .42, noCentro);
#if MANCHA == 1
// Óleo: preto e brilhante, com um colorido fraco que só aparece de lado.
float deLado = pow(1. - abs(normalize(cameraPosition - vW).y), 3.);
vec3 film = .5 + .5 * cos(6.283 * (blot * 2.5 + deLado + vec3(0., .33, .67)));
color = vec3(.013, .012, .014) + film * ${glsl(MANCHA.coloridoDoOleo)} * deLado * beirada;
#elif MANCHA == 2
// Limo: tufos verdes, com o miolo claro.
color = mix(vec3(.03, .055, .012), vec3(.075, .13, .03), smoothstep(.3, .75, speck) * beirada);
#else
// Ferrugem: laranja escura e fosca, mais fechada no meio.
color = mix(vec3(.125, .046, .016), vec3(.06, .02, .008), smoothstep(.3, .7, speck * .5 + blot * .5) * beirada);
#endif
#endif`;

const PRACA = dadosDaRegiao('plaza');

/** O tamanho da mancha: encolhe das bordas para o centro, até a escala mínima, enquanto sai. */
export function escalaDaSujeira(alvo: Alvo, dados: DadosDaRegiao = PRACA): number {
  return 1 - (1 - LAVAGEM.escalaMinima) * Math.min(1, lavarProgresso(dados, alvo));
}

/** Manchas que acabaram de sair: somem depressa, saindo do tamanho em que ficaram. */
export function criarEsmaecimentoDaSujeira() {
  const restante = new Map<number, number>();
  return {
    comecar(indice: number): void {
      restante.set(indice, LAVAGEM.sumicoEmSegundos);
    },
    ativo: (indice: number): boolean => restante.has(indice),
    /** O tamanho de uma mancha que está sumindo, ou null se ela não está. */
    escalar(indice: number): number | null {
      const segundos = restante.get(indice);
      return segundos === undefined
        ? null
        : LAVAGEM.escalaMinima * (segundos / LAVAGEM.sumicoEmSegundos);
    },
    atualizar(dtEmSegundos: number): void {
      for (const [indice, segundos] of restante) {
        if (segundos - dtEmSegundos <= 0) restante.delete(indice);
        else restante.set(indice, segundos - dtEmSegundos);
      }
    },
    limpar(): void {
      restante.clear();
    },
  };
}

export type EsmaecimentoDaSujeira = ReturnType<typeof criarEsmaecimentoDaSujeira>;
