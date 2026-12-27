# O arquivo salvo
Como a partida é guardada, e o que fazer quando o formato muda.

## O que é guardado
O dinheiro, os níveis, a posição, cada alvo, o lodo comprimido, os consertos, as lojas, os pedidos e o que foi feito em cada região. Opções, conquistas e melhor tempo ficam separados: começar do zero não os apaga.

O jogo salva sozinho depois de vender, melhorar e limpar uma área, e quando a janela perde o foco ou fecha.

## Como funciona
| Arquivo | O que faz |
|---|---|
| `src/regras/partida/partida-salva.ts` | tira o retrato do estado e o põe de volta |
| `src/plataforma/partida-salva/formato.ts` | o formato exato do arquivo |
| `src/plataforma/partida-salva/estado-para-arquivo.ts` | troca os nomes do código pelos do arquivo |
| `src/plataforma/partida-salva/arquivo-para-estado.ts` | o caminho de volta |
| `src/plataforma/partida-salva/conferir.ts` | recusa arquivo estragado ou impossível |
| `src/plataforma/partida-salva/conversoes.ts` | traz partidas antigas para a versão atual |
| `src/plataforma/partida-salva/guardar-e-abrir.ts` | grava, lê e apaga |
| `src/plataforma/plataforma.ts` | onde gravar: muda entre navegador e programa |

**Os nomes no arquivo são em inglês e não mudam nunca.** No código o campo se chama `dinheiro`; no arquivo, `money`. A tradução mora nos dois arquivos acima.

Para não perder tudo se o computador desligar no meio, o jogo grava primeiro numa cópia e só depois por cima.

## Quando a partida não abre
- **Estragada:** guarda-se uma cópia em `save.broken`, avisa-se e começa uma nova. O jogo nunca pode travar por causa do arquivo. Sem partida aberta, o jogo tenta essa cópia de novo a cada abertura: se a versão atual a entende, ela volta a ser a partida.
- **Antiga, com conversão** (versão 5 em diante): é convertida, e o menu avisa uma vez.
- **Antiga demais:** guarda-se a cópia e começa uma nova.

## Acrescentar um campo
1. Ponha o campo no estado do assunto e em `src/regras/partida/partida-salva.ts`.
2. Dê o nome em inglês em `src/plataforma/partida-salva/formato.ts`, e ligue os dois nos arquivos de ida e volta.
3. Confira o valor em `src/plataforma/partida-salva/conferir-campos.ts`. Trate como desconhecido: tipo, limite e tamanho.
4. Partida antiga não tem o campo. Se um valor padrão resolve, basta aceitar a ausência. Se não, suba `VERSAO_DO_SALVAMENTO` e escreva a conversão.
5. Rode os roteiros:

```bash
npx vite-node scripts/conferir/salvar-no-meio.ts
npx vite-node scripts/robo/partidas-antigas.ts
```

## Cuidados
- Várias listas guardam a **posição**, não o nome: alvos, consertos, lojas, pedidos. Item novo entra no fim.
- Um campo ausente é diferente de um campo com valor vazio. Quem cuida disso é `src/plataforma/partida-salva/sem-ausentes.ts`.
- Mudou o sorteio ou a quantidade de alvos, aumente `versaoDoMapa` em `src/configuracao/partida/salvamento.ts`.
