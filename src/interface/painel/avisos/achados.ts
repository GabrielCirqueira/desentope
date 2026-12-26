// Os achados no alto à direita: raro e conquista, até dois de cada vez.
import { ACHIEVEMENTS, type AchievementCode } from '#configuracao/conquistas/conquistas';
import { HUD } from '#configuracao/painel/painel';
import { RARES, type RareId } from '#configuracao/raros/raros';
import { createElement } from '#interface/pecas/escrever-no-html';
import { t } from '../../../locales/index';

// Selo de art/design/telas/HudPecas.html.
const SEAL =
  '<svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="33" fill="#FFC629" stroke="#14264D" stroke-width="5"/><path d="m22 39 11 11 21-24" fill="none" stroke="#14264D" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

interface Find {
  picture: string | null;
  kind: string;
  name: string;
  count: string;
}

function createCard(parent: HTMLElement, find: Find): HTMLElement {
  const card = createElement(parent, 'achado');
  if (find.picture) {
    const image = document.createElement('img');
    image.src = find.picture;
    image.alt = '';
    card.append(image);
  } else card.innerHTML = SEAL;
  const text = createElement(card, '', 'span');
  createElement(text, '', 'span').textContent = find.kind;
  createElement(text, '', 'b').textContent = find.name;
  createElement(text, '', 'span').textContent = find.count;
  return card;
}

export function createFinds(parent: HTMLElement) {
  const box = createElement(parent, 'achados');
  box.setAttribute('role', 'status');
  const waiting: Find[] = [];
  const shown: { card: HTMLElement; left: number }[] = [];
  return {
    rare(id: RareId, found: number, total: number = RARES.length): void {
      waiting.push({
        picture: `/icons/3d/rares/${id}.webp`,
        kind: t('find.rare'),
        name: t(`rare.${id}`),
        count: t('find.count', { done: found, total }),
      });
    },
    achievement(code: AchievementCode, done: number): void {
      waiting.push({
        picture: null,
        kind: t('find.achievement'),
        name: t(`achievement.${code}`),
        count: t('find.count', { done, total: ACHIEVEMENTS.length }),
      });
    },
    update(seconds: number): void {
      for (const [index, item] of [...shown.entries()].reverse()) {
        item.left -= seconds;
        if (item.left > 0) continue;
        item.card.remove();
        shown.splice(index, 1);
      }
      while (seconds > 0 && shown.length < HUD.findsShown) {
        const find = waiting.shift();
        if (!find) return;
        shown.push({ card: createCard(box, find), left: HUD.findSeconds });
      }
    },
  };
}
