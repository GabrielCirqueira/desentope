// As duas faixas do fim de um capítulo: o que acabou e mudou, e o que vem agora.
import { REABERTURA } from '#configuracao/lixo/area-quase-limpa';
import { PAINEL } from '#configuracao/painel/painel';
import type { Faixa } from '#interface/painel/avisos/faixas';
import { formatarTempo } from '#interface/pecas/formatar';
import { nomeDaMissao, nomeDoPasso } from '#interface/pecas/texto-da-missao';
import type { Missao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { etapaDaLoja } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

/** A vida que volta quando a praça passa de cada parte limpa. */
const VIDA = [
  { parte: REABERTURA.fonteEm, chave: 'mission.changed.fountain' },
  { parte: REABERTURA.passarosEm, chave: 'mission.changed.birds' },
] as const;

/** O que mudou desde o capítulo anterior: a vida que voltou ou, sem isso, o que é da região. */
function oQueMudou(estado: EstadoDoJogo, limpoAntes: number | null): string {
  const limpo = pegarLimpoEmPorcentagem(estado) / 100;
  const nova =
    estado.regiao === 'plaza' &&
    limpoAntes !== null &&
    VIDA.find(({ parte }) => limpoAntes < parte && limpo >= parte);
  return t(nova ? nova.chave : `mission.changed.${estado.regiao}`);
}

/** O que o próximo capítulo abre: a loja da área ou, se já abriu, o passo da vez. */
function oQueLibera(estado: EstadoDoJogo, missao: Missao): string {
  const loja = dadosDe(estado).lojas[missao.indice];
  if (loja && etapaDaLoja(estado, missao.indice) === 'closed')
    return t('mission.unlocks', { nome: t(loja.chaveDoNome as ChaveDoTexto) });
  const passo = missao.passos[missao.passoAtual];
  return passo ? nomeDoPasso(passo) : '';
}

export function criarFimDoCapitulo() {
  // Nulo na primeira vez: numa partida aberta pelo meio, não se sabe o que já tinha voltado.
  let limpoDoAnterior: number | null = null;
  /** O capítulo que já foi apresentado: fechar outro antes dele não o apresenta de novo. */
  let apresentado: string | null = null;
  return (estado: EstadoDoJogo, area: number, dinheiro: number): Faixa[] => {
    const { lista, principal } = estado.missoes;
    const pronto = lista.find(
      ({ tipo, regiao, indice }) =>
        tipo === 'chapter' && regiao === estado.regiao && indice === area,
    );
    if (!pronto) return [];
    // O tempo por área é guardado pelo número dela, junto para as três regiões: só o da praça é certo.
    const segundos = estado.numeros.areaEmSegundos[area] ?? 0;
    const faixas: Faixa[] = [
      {
        titulo: t('mission.chapterDone', { nome: nomeDaMissao(pronto, estado.versaoDoMapa) }),
        detalhe: t(estado.regiao === 'plaza' ? 'mission.chapterDetail' : 'mission.chapterPrize', {
          dinheiro: `$${dinheiro.toLocaleString('pt-BR')}`,
          tempo: formatarTempo(segundos),
          mudanca: oQueMudou(estado, limpoDoAnterior),
        }),
        segundos: PAINEL.faixaDoCapituloEmSegundos,
      },
    ];
    limpoDoAnterior = pegarLimpoEmPorcentagem(estado) / 100;
    if (
      principal?.tipo === 'chapter' &&
      principal.regiao === estado.regiao &&
      principal.id !== apresentado
    ) {
      apresentado = principal.id;
      faixas.push({
        titulo: nomeDaMissao(principal, estado.versaoDoMapa),
        detalhe: oQueLibera(estado, principal),
        segundos: PAINEL.faixaDoCapituloEmSegundos,
      });
    }
    return faixas;
  };
}
