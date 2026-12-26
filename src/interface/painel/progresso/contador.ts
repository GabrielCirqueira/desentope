// O contador grande da sujeira que falta.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { formatarQuantidade } from '#interface/pecas/formatar';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarSujeiraRestante } from '#regras/partida/progresso';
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

/** A placa da "sujeira restante". Devolve também a caixa, onde a barra da área se prende. */
export function criarContador(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'contador');
  const placa = criarElemento(caixa, 'contador-placa');
  criarElemento(placa, '', 'b').textContent = t('hud.dirtLeft');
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
    atualizar(estado: EstadoDoJogo): void {
      const esquerda = pegarSujeiraRestante(estado);
      const agora = performance.now() / 1000;
      const dt = agora - tempo;
      tempo = agora;
      queda(alvo >= 0 ? alvo - esquerda : 0, agora);
      alvo = esquerda;
      // Partida nova ou carregada: o número pula direto.
      const pulos = mostrado < 0 || esquerda > mostrado;
      mostrado = pulos
        ? esquerda
        : mostrado + (esquerda - mostrado) * Math.min(1, dt / PAINEL.contadorEmSegundos);
      const valor = Math.round((Math.abs(mostrado - esquerda) < 1 ? esquerda : mostrado) * subida);
      if (valor === escrito) return;
      escrito = valor;
      texto.set(formatarQuantidade(valor));
    },
  };
}
