// O contador grande da sujeira que falta.
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { formatarQuantidade } from '#interface/pecas/formatar';
import { pegarAreaEmPorcentagem } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem, pegarSujeiraRestante } from '#regras/partida/progresso';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

/** As quedas grandes: somam no mesmo texto enquanto ele está na tela. */
function criarQueda(pai: HTMLElement) {
  const texto = criarTexto(pai, 'solto queda', 'span');
  texto.elemento.hidden = true;
  let total = 0;
  let ate = 0;
  return (perdido: number, agora: number): void => {
    if (perdido >= PAINEL.pontosDaQuedaDoGrande) {
      total = agora > ate ? perdido : total + perdido;
      ate = agora + PAINEL.quedaEmSegundos;
      texto.set(t('hud.drop', { valor: formatarQuantidade(total) }));
    }
    texto.elemento.hidden = agora > ate;
  };
}

/** O que o número grande diz fora da praça: quanto da área, ou da região inteira, está limpo. */
function limpoDaqui(estado: EstadoDoJogo, area: number): { nome: string; porcentagem: number } {
  const regras = dadosDe(estado).areas[area];
  return regras
    ? {
        nome: t(`layer.${regras.id as IdDoMaterial}`),
        porcentagem: pegarAreaEmPorcentagem(estado, area),
      }
    : { nome: t(`region.${estado.regiao}`), porcentagem: pegarLimpoEmPorcentagem(estado) };
}

/** A placa da "sujeira restante". Devolve também a caixa, onde a barra da área se prende. */
export function criarContador(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'contador');
  const placa = criarElemento(caixa, 'contador-placa');
  const titulo = criarTexto(placa, '', 'b');
  criarElemento(placa, '', 'i');
  const texto = criarTexto(placa, '', 'span');
  const queda = criarQueda(caixa);
  let mostrado = -1;
  let escrito = -1;
  let alvo = -1;
  let tempo = 0;
  let subida = 1;
  return {
    caixa,
    /** No voo do começo, o número sobe de zero até o valor. */
    definirSubida(fracao: number): void {
      subida = fracao;
    },
    /** `area`: a que a barra de baixo segue. Fora da praça o número grande é a porcentagem dela. */
    atualizar(estado: EstadoDoJogo, area: number): void {
      if (estado.regiao !== 'plaza') {
        const { nome, porcentagem } = limpoDaqui(estado, area);
        titulo.set(t('hud.areaClean', { nome }));
        texto.set(t('hud.percent', { porcentagem }));
        // De volta à praça, o número pula direto, sem mostrar queda.
        mostrado = -1;
        escrito = -1;
        alvo = -1;
        return;
      }
      titulo.set(t('hud.dirtLeft'));
      const sobra = pegarSujeiraRestante(estado);
      const agora = performance.now() / 1000;
      const dt = agora - tempo;
      tempo = agora;
      queda(alvo >= 0 ? alvo - sobra : 0, agora);
      alvo = sobra;
      // Partida nova ou carregada: o número pula direto.
      const pulos = mostrado < 0 || sobra > mostrado;
      mostrado = pulos
        ? sobra
        : mostrado + (sobra - mostrado) * Math.min(1, dt / PAINEL.contadorEmSegundos);
      const valor = Math.round((Math.abs(mostrado - sobra) < 1 ? sobra : mostrado) * subida);
      if (valor === escrito) return;
      escrito = valor;
      texto.set(formatarQuantidade(valor));
    },
  };
}
