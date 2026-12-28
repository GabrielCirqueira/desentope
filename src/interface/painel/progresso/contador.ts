// O contador grande da sujeira que falta.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { formatarQuantidade } from '#interface/pecas/formatar';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import { pegarSobraDaPraca } from '#regras/final/resumo-da-praca';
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
  return {
    somar(perdido: number, agora: number): void {
      if (perdido >= PAINEL.pontosDaQuedaDoGrande) {
        total = agora > ate ? perdido : total + perdido;
        ate = agora + PAINEL.quedaEmSegundos;
        texto.set(t('hud.drop', { valor: formatarQuantidade(total) }));
      }
      texto.elemento.hidden = agora > ate;
    },
    esconder(): void {
      ate = 0;
      texto.elemento.hidden = true;
    },
  };
}

/** O que o número grande diz fora da praça: quanto da área, ou da região inteira, está limpo. */
function limpoDaqui(estado: EstadoDoJogo, area: number): { nome: string; porcentagem: number } {
  const regras = dadosDe(estado).areas[area];
  return regras
    ? {
        nome: nomeDaArea(estado.versaoDoMapa, estado.regiao, area),
        porcentagem: pegarAreaEmPorcentagem(estado, area),
      }
    : { nome: t(`region.${estado.regiao}`), porcentagem: pegarLimpoEmPorcentagem(estado) };
}

/** "3 lojas fechadas, 2 consertos": o que ainda dá para fazer na praça limpa. */
function escreverSobra({
  lojas,
  pedidos,
  consertos,
}: NonNullable<ReturnType<typeof pegarSobraDaPraca>>): string {
  const partes: string[] = [];
  if (lojas > 0)
    partes.push(lojas === 1 ? t('hud.leftShop') : t('hud.leftShops', { quantidade: lojas }));
  if (consertos > 0)
    partes.push(
      consertos === 1 ? t('hud.leftRepair') : t('hud.leftRepairs', { quantidade: consertos }),
    );
  if (pedidos > 0) partes.push(t('hud.leftRequest'));
  // Cada parte fica inteira na mesma linha.
  const linhas = partes.map((parte) => parte.replaceAll(' ', '\u00a0'));
  return linhas.join(', ') || t('hud.allDone');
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
        caixa.classList.remove('pronto');
        queda.esconder();
        titulo.set(t('hud.areaClean', { nome }));
        texto.set(t('hud.percent', { porcentagem }));
        // De volta à praça, o número pula direto, sem mostrar queda.
        mostrado = -1;
        escrito = -1;
        alvo = -1;
        return;
      }
      const sobraDaPraca = pegarSobraDaPraca(estado);
      caixa.classList.toggle('pronto', sobraDaPraca !== null);
      if (sobraDaPraca) {
        titulo.set(t('hud.plazaClean'));
        texto.set(escreverSobra(sobraDaPraca));
        queda.esconder();
        escrito = -1;
        return;
      }
      titulo.set(t('hud.dirtLeft'));
      const sobra = pegarSujeiraRestante(estado);
      const agora = performance.now() / 1000;
      const dt = agora - tempo;
      tempo = agora;
      queda.somar(alvo >= 0 ? alvo - sobra : 0, agora);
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
