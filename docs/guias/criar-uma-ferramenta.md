# Criar uma ferramenta
O caminho para pôr uma ferramenta nova na barra, do modelo ao som.

Exemplo: um **soprador** que tira folhas de longe. O código dele é `blower`.

## 1. O modelo
Ponha o `.glb` em `public/models/tools/`, gere o leve com `make art-light` e cadastre o nome em `src/configuracao/cena/pastas/ferramentas.ts`. Rode `make models`.

## 2. Os números
Em `src/configuracao/ferramentas/comum/ferramentas.ts`:

- acrescente `'blower'` ao **fim** de `IDS_DAS_FERRAMENTAS_DE_GARI`;
- diga o que ela tira em `TIRADO_POR`, por exemplo `leaves: ['rake', 'blower']`;
- dê um preço em `CUSTO_DAS_FERRAMENTAS_DE_GARI`;
- se o gesto tiver tempo ou alcance próprio, ponha em `GESTOS`.

Em `src/configuracao/ferramentas/comum/barra.ts`, acrescente o espaço, a tecla e o ícone.

## 3. A regra
Crie a pasta dela em `src/regras/ferramentas/`, com uma função que recebe o estado e o tempo do passo. Copie a forma de `src/regras/ferramentas/pegador/catar.ts`, que é a mais simples. Chame a função em `src/regras/lixo/usar/usar.ts` ou, se ela agir sem alvo na mira, em `src/regras/partida/passo.ts`.

## 4. O desenho
Diga qual modelo e qual movimento em `src/desenho/ferramentas/comum/forma-da-ferramenta.ts`. Se nenhuma curva pronta servir, crie uma em `src/desenho/ferramentas/curvas/`.

## 5. O nome e a barraca
O nome e a frase dela vão em `src/textos/pt-BR/ferramentas-e-raros.ts`. A barraca lista o que está em `src/interface/telas/barraca/artigos.ts`.

## 6. O som
Veja `docs/guias/colocar-um-som.md`. O som da ferramenta sai de `src/som/reacoes/reagir-a-ferramentas.ts`.

## 7. O arquivo salvo
Partida antiga não conhece a ferramenta. Confira em `src/plataforma/partida-salva/conferir-campos.ts` se a falta dela é aceita como "não tem".

## 8. Conferir
Depois de `npm run check`, que acusa quase tudo que ficou faltando, rode `make balance`: uma ferramenta a mais muda o ritmo. Por fim, abra o jogo, compre, use, salve e abra de novo.
