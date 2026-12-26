// A mancha: óleo, limo ou ferrugem, que encolhe ao ser lavada.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { LAVAGEM } from '#configuracao/lixo/tipos-de-alvo';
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

/** A cor e o recorte de cada mancha: nenhuma parece lodo, nem em preto e branco. */
export const COR_DA_MANCHA = /* glsl */ `
#ifdef MANCHA
float blot = texture2D(uDetail, vW.xz * .45).b, speck = texture2D(uDetail, vW.xz * 1.7).g;
#if MANCHA == 1
// Óleo: quase preto, com o arco-íris em faixas que mudam com o lugar de onde se olha.
vec3 toEye = normalize(cameraPosition - vW);
float band = blot * 5. + toEye.y * 3. + (speck - .5) * 1.2;
vec3 film = .5 + .5 * cos(6.283 * (band * .5 + vec3(0., .33, .67)));
color = mix(vec3(.012, .012, .016), film * vec3(.085, .07, .12), smoothstep(.42, .68, blot + (speck - .5) * .2) * .6);
#elif MANCHA == 2
// Limo: tufos verdes, com o miolo claro.
color = mix(vec3(.012, .035, .006), vec3(.075, .14, .022), smoothstep(.3, .75, speck));
#else
// Ferrugem: laranja queimado em flocos, com falhas por onde se vê o piso.
if (speck < .3 && blot < .55) discard;
color = mix(vec3(.06, .014, .005), vec3(.23, .068, .016), smoothstep(.35, .75, speck * .6 + blot * .4));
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
