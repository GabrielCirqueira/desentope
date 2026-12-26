# Criar uma tela
Do arquivo ao botão que a abre.

Exemplo: uma tela de **Novidades da versão**, com o código `news`. A mais simples para copiar é `src/interface/telas/menu/creditos.ts`.

## 1. Os textos
Em `src/textos/pt-BR/menu-e-pausa.ts`, acrescente `news.title` e as frases. Nenhum texto visível fica no código.

## 2. A tela
Dentro de `src/interface/telas/menu/`, crie `novidades.ts`:

```ts
// O que mudou nesta versão.
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { t } from '#textos/textos';

export function criarNovidades(pai: HTMLElement, aoFundo: () => void) {
  const tela = criarElemento(pai, 'tela tela-de-novidades');
  tela.hidden = true;
  criarElemento(tela, 'titulo tela-titulo', 'h1').textContent = t('news.title');
  const fundo = criarElemento(tela, 'placa fixa centro tela-voltar', 'button');
  fundo.textContent = t('screen.back');
  fundo.addEventListener('click', aoFundo);
  return {
    mostrar() {
      tela.hidden = false;
      fundo.focus();
    },
    esconder() {
      tela.hidden = true;
    },
  };
}
```

O `focus()` é o que faz o teclado e o controle funcionarem.

## 3. O caminho
Em `src/aplicacao/abertura/caminhos-entre-telas.ts`:

- acrescente `'news'` ao tipo `Tela`;
- diga de onde se chega e para onde ela vai, em `PASSAGENS`;
- se ela volta para quem a abriu, ponha também em `CAMADAS`. O Esc passa a funcionar sozinho.

## 4. Criar e mostrar
Crie a tela em `src/aplicacao/abertura/criar-telas.ts` e mostre-a em `src/aplicacao/abertura/mostrar-telas.ts`. O botão que a abre vai na tela de origem: em `src/interface/telas/menu/menu.ts`, copie o de Créditos.

Se ela abre pelo menu, acrescente `'news'` também em `SOBRE_MENU`, no mesmo arquivo de mostrar. Sem isso, a praça se limpa de novo a cada volta ao menu. O TypeScript não avisa.

## 5. O estilo
Crie o `.css` em `src/interface/estilos/telas/` e acrescente a linha no **fim** de `src/interface/estilos/estilos.css`. Aproveite as peças prontas: `docs/arquitetura/estilos.md`.

## 6. Conferir
1. `npm run check`.
2. Abra, feche com Esc, com o botão e com o controle.
3. `make tamanhos` procura corte em telas pequenas e grandes.
