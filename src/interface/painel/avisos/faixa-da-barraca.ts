// A faixa de quando a barraca ganha coisa: a ferramenta que liberou, ou só os níveis.
import {
  BARRA_DE_FERRAMENTAS,
  LUGARES_DA_BARRA_DE_FERRAMENTAS,
} from '#configuracao/ferramentas/comum/barra';
import type { Faixa } from '#interface/painel/avisos/faixas';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type ChaveDoTexto, t } from '#textos/textos';

export function faixaDaBarraca(
  evento: Extract<EventoDoJogo, { type: 'barracaComNovidade' }>,
): Faixa {
  const { ferramentas, subiuONivel } = evento;
  const [primeira] = ferramentas;
  if (!primeira) return { titulo: t('banner.newLevels'), detalhe: '' };
  const nomes = new Intl.ListFormat('pt-BR').format(
    ferramentas.map((id) => t(`tool.${id}` as ChaveDoTexto)),
  );
  const tira = ferramentas.map((id) => t(`stall.${id}.for` as ChaveDoTexto)).join('; ');
  const texto = t('banner.newToolFor', { que: tira });
  const icone = LUGARES_DA_BARRA_DE_FERRAMENTAS.find((l) => l.ferramenta === primeira)?.icone;
  return {
    titulo: t('banner.newTool', { ferramenta: nomes }),
    detalhe: subiuONivel ? t('banner.andLevels', { texto }) : texto,
    imagem: `${BARRA_DE_FERRAMENTAS.pastaDoIcone}/${icone}.webp`,
  };
}
