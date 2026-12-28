// As quatro melhorias sempre à vista, com a tecla: a que dá para comprar acende.
import { IDS_DA_MELHORIA, type IdDaMelhoria } from '#configuracao/comercio/melhorias';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro } from '#interface/pecas/formatar';
import { limiteDaMelhoria, pegarCustoDaMelhoria, podeComprar } from '#regras/comercio/melhorias';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

export const IMAGENS_DA_MELHORIA: Record<IdDaMelhoria, string> = {
  size: '/icons/3d/tools/broom.webp',
  strength: '/icons/3d/upgrades/strength.webp',
  speed: '/icons/3d/upgrades/speed.webp',
  backpack: '/icons/3d/upgrades/backpack.webp',
};

function criarLugar(pai: HTMLElement, id: IdDaMelhoria, chave: number) {
  const caixa = criarElemento(pai, 'vaga');
  const imagem = document.createElement('img');
  imagem.src = IMAGENS_DA_MELHORIA[id];
  imagem.alt = t(`upgrade.${id}.name`);
  caixa.append(imagem);
  const preco = criarTexto(caixa, '', 'span');
  const enchimento = criarElemento(criarElemento(caixa, 'barra'), '', 'i');
  criarElemento(caixa, '', 'u').textContent = String(chave);
  let mostrado = '';
  return {
    atualizar(estado: EstadoDoJogo): void {
      const noMaximo = estado.niveis[id] >= limiteDaMelhoria(estado, id);
      const custo = noMaximo ? 0 : pegarCustoDaMelhoria(id, estado.niveis[id], estado.versaoDoMapa);
      const parte = noMaximo ? 100 : Math.min(100, Math.floor((estado.dinheiro / custo) * 100));
      const pronto = podeComprar(estado, id);
      const proximo = `${noMaximo}|${custo}|${parte}|${pronto}`;
      if (proximo === mostrado) return;
      mostrado = proximo;
      caixa.classList.toggle('maximo', noMaximo);
      caixa.classList.toggle('pode', pronto);
      preco.set(noMaximo ? t('hud.max') : t('hud.money', { valor: formatarDinheiro(custo) }));
      enchimento.style.width = `${parte}%`;
    },
    /** Sem dinheiro: a vaga balança. */
    negar(): void {
      caixa.classList.remove('sem');
      // Força o navegador a recomeçar a animação.
      void caixa.offsetWidth;
      caixa.classList.add('sem');
    },
  };
}

export function criarLugares(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'vagas');
  const lugares = IDS_DA_MELHORIA.map((id, indice) => ({
    id,
    ...criarLugar(caixa, id, indice + 1),
  }));
  return {
    elemento: caixa,
    negar(id: IdDaMelhoria): void {
      lugares.find((lugar) => lugar.id === id)?.negar();
    },
    atualizar(estado: EstadoDoJogo): void {
      for (const lugar of lugares) lugar.atualizar(estado);
    },
  };
}
