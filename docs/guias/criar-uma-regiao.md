# Criar uma região
O caminho para uma quarta região, do mapa ao portão. É o trabalho mais longo dos guias: espere vários dias de ajuste.

Exemplo: uma **praia**, com o código `beach`.

## 1. O mapa
Escreva a planta em letras em `art/geradores/mapas/`, seguindo a feira e o parque, e gere o arquivo. As peças vêm do kit de `docs/referencia/kit-modular.md`. O resultado vai para `src/configuracao/regioes/mapas/`.

Registre a leitura dele em `src/configuracao/regioes/mapas-das-regioes.ts`.

## 2. O cadastro
- `src/configuracao/regioes/regioes.ts`: o código em `IdDaRegiao` e em `IDS_DA_REGIAO`, e a linha com o número de áreas, a sujeira e o que pede para abrir.
- `src/configuracao/regioes/portoes.ts`: onde fica o portão na praça.
- `src/configuracao/regioes/cenario-do-portao.ts`: o que se vê atrás da grade.
- `src/configuracao/regioes/aparencia-das-regioes.ts`: cor do lodo, água e ponto de chegada.

## 3. As áreas
Dentro de `src/configuracao/`, crie a pasta `praia` com a tabela de áreas. Copie a forma de `src/configuracao/parque/areas-do-parque.ts`.

## 4. Juntar para as regras
Acrescente a região em `src/regras/regioes/dados-da-regiao.ts`. Rode `npm run check`: o TypeScript aponta cada tabela que ainda não conhece `beach`, como as paradas dos moradores e os lugares do gato.

## 5. Os textos e o som
O nome vai em `src/textos/pt-BR/regioes-e-mapa.ts`. O som de fundo vai em `src/configuracao/som/natureza.ts`.

## 6. A luz
Rode `make luz`. Demora alguns minutos.

## 7. O arquivo salvo
Partida antiga não tem a região. Suba a versão e escreva a conversão, como em `docs/arquitetura/arquivo-salvo.md`, mesmo que ela não mude nada.

## 8. O final
`src/regras/final/final.ts` exige todas as regiões de `IDS_DA_REGIAO`. Uma região nova passa a ser obrigatória para terminar o jogo. Decida se é isso que se quer.

## 9. Conferir
- `node scripts/medir/troca-de-regiao.ts`: ir e voltar 50 vezes sem perder memória.
- `make balance`: o ritmo da cidade muda.
- Abra o jogo, entre, salve dentro dela e abra de novo.
