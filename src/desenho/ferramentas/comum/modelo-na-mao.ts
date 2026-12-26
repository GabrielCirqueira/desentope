// Prepara o modelo de cada ferramenta para a mão.
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDoDesenhoDaFerramenta } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { nivelDaFerramenta } from '#regras/ferramentas/comum/gestos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ehPlantio } from '#regras/reabertura/consertos';

/**
 * O modelo de cada ferramenta na mão. O Escovão é desenhado pela ferramenta de chão (cabeça no
 * piso).
 */
const DESENHO_DE: Partial<Record<IdDaFerramentaDeGari, IdDoDesenhoDaFerramenta>> = {
  hands: 'hand',
  rake: 'rake',
  grabber: 'grabber',
  shovel: 'shovel',
  hook: 'hook',
  hose: 'hose',
  axe: 'axe',
  sledgehammer: 'sledgehammer',
};

/** Segurando E na porta de uma loja fechada: o pé de cabra toma o lugar da ferramenta. */
export const estaAlavancando = (estado: EstadoDoJogo): boolean =>
  estado.reabertura.tipoDaSegurada === 'shop' && estado.reabertura.segurado;

/** Só a ferramenta da mão existe na cena. As luvas só aparecem quando há algo à vista. */
function desenhoPara(estado: EstadoDoJogo): IdDoDesenhoDaFerramenta | null {
  // Empurrando o carrinho, as mãos estão ocupadas.
  if (estado.carrinho.segurado) return null;
  if (estaAlavancando(estado)) return 'crowbar';
  if (ehPlantio(estado)) return 'shovel';
  if (estado.brinquedos.passeio) return null;
  const segurado = estado.ferramentas.segurado;
  const desenho = segurado ? DESENHO_DE[segurado] : undefined;
  if (!desenho) return null;
  if (segurado === 'hands' && !estado.alvos[estado.alvoDaMira]) return null;
  return desenho;
}

/** Põe na mão a ferramenta escolhida na barra. */
export const criarFerramentaDaMao =
  (desenho: DesenhoDaFerramenta) =>
  (estado: EstadoDoJogo): void => {
    desenho.definirFerramenta(desenhoPara(estado));
    desenho.definirNivel(nivelDaFerramenta(estado));
  };
