# Simulador de Gari
Jogo casual 3D em primeira pessoa: limpar a praça, a feira e o parque. TypeScript + Three.js, sem engine. Navegador e Linux hoje; Steam e Android depois.

- Entender o projeto: `docs/arquitetura/visao-geral.md`. Um assunto do jogo: `docs/funcionalidades/`. Como fazer algo novo: `docs/guias/`. Índice: `docs/README.md`.
- **Antes de mexer num assunto, leia o documento dele.** Mudou o jogo, mude o documento na mesma tarefa.
- Se o código e os documentos discordarem, pare e pergunte. Não escolha sozinho.

## Comandos
| Comando | O que faz |
|---|---|
| `make dev` / `make dev-navegador` | abre o jogo na janela / no navegador |
| `make check` | tipos, Biome, luz, links e arrumação |
| `make fix` | formata e corrige o que dá |
| `make balance` | o robô joga tudo e confere o ritmo |
| `make medir` | quadros por segundo nos três níveis |
| `make models`, `make audio`, `make tamanhos` | conferem modelos, sons e telas |
| `make luz` | grava a luz; rode quando o mapa ou um modelo mudar |
| `make build`, `make pacote-linux` | versão final |

A lista inteira está em `docs/comecar/comandos.md`. **Uma tarefa só está pronta quando `make check` passa e o jogo foi aberto e olhado.**

## Camadas
| Pasta de `src/` | O que tem | Pode usar |
|---|---|---|
| `configuracao` | números, preços, cores, tabelas | nada |
| `regras` | o que acontece no jogo | `configuracao` |
| `desenho`, `som` | o que se vê em 3D e o que se ouve | `regras` (só ler), `configuracao` |
| `interface` | painel, telas e estilos | `regras` (só ler), `configuracao`, `textos` |
| `entrada`, `plataforma` | teclado, mouse e controle; arquivo salvo | os tipos de `regras` |
| `textos` | tudo que a pessoa lê, em pt-BR | nada |
| `aplicacao` | abre o jogo e liga as partes | todas |

- O mesmo assunto tem o mesmo nome em todas: `configuracao/ferramentas/gancho`, `regras/ferramentas/gancho`, `desenho/ferramentas/gancho`.
- Importe pelo atalho: `#regras/lodo/lodo`. Nunca `../../`.
- `entrada` vira **ação**; `regras` muda o estado e avisa com **eventos**; `desenho`, `interface` e `som` reagem. Só `regras` muda o estado.
- `regras` nunca usa Three.js, HTML, `window`, `Date.now()` ou `Math.random()`. Tempo e sorteio entram por parâmetro.
- Só `plataforma` sabe onde o jogo está rodando.

## Código
- Português, sem acento, em arquivo, função, tipo e campo. As palavras vêm de `docs/referencia/glossario.csv`; palavra nova entra lá primeiro.
- Função começa com verbo: `venderCarga`. Sim ou não: `ehAlvo`, `temLodo`, `podeVender`.
- **Código gravado em arquivo fica em inglês** (`rake`, `plaza`, nomes de modelo, som e chave de texto). A lista está em `docs/arquitetura/codigos-em-ingles.md`. Trocar um deles quebra partida salva.
- Limites: arquivo 200 linhas, tabela 400, estilo 250, função 50, pasta 12 arquivos. Um assunto por arquivo.
- A primeira linha do arquivo diz para que ele serve. Comentário explica o porquê, sem número de lote ou tópico.
- Número fica em `configuracao`, com a unidade no nome: `alcanceEmMetros`. Texto fica em `textos`.
- Proibido: `any`, `@ts-ignore`, `!` para calar erro, variável global que muda, erro engolido em silêncio.
- Dado de fora entra como `unknown` e é validado.
- O Biome cuida da escrita. Não desligue regra, não instale ESLint nem Prettier.
- Procure se já existe antes de criar. Não crie abstração para um uso só, nem função que ninguém pediu.
- Biblioteca nova só com aprovação. Explique para que serve e quanto pesa.

## O que parece inocente e quebra
- Ordem do sorteio, dos passos em `src/regras/partida/passo.ts` e das listas: a mesma semente tem de dar a mesma partida.
- Listas guardadas pela posição (consertos, lojas, pedidos, alvos): item novo entra no **fim**.
- Ordem dos `@import` em `src/interface/estilos/estilos.css`: a última regra ganha.
- Ordem de criação em `src/desenho/cena/tudo-que-se-ve.ts`: é a ordem do desenho.

## Desempenho
- Coisas iguais saem por instância; peças que voam vêm de uma reserva criada no carregamento.
- Nada de criar vetor, lista ou função a cada quadro.
- O que sai da cena é descartado com `dispose()`. Só o sol faz sombra.
- Meça antes e depois com `make medir`. Mais de 5% pior, ache a causa. Meta: 60 quadros em PC simples.

## Modelos 3D
- O jogo só carrega `.glb` de `public/models-light/` (Leve), `public/models-detail/` e `public/models-detail-far/` (Normal) e `public/models-ultra/` e `public/models-ultra-far/` (Ultra), com os mesmos nomes. `public/models/` é o conjunto antigo: fica no disco e ninguém carrega. O código pede pelo nome e não sabe qual veio.
- Nunca edite um `.glb`: mude o original em `art/`, exporte e rode `make art-light G=nome`.
- Todo modelo é cadastrado em `src/configuracao/cena/pastas/`. Posição se lê dos encaixes do modelo.
- Medidas, cores e limites: `docs/referencia/estilo-visual.md`. Modelo de fora só com a licença em `art/LICENSES.md`.

## Arquivo salvo
- Mudou o formato, suba a versão e escreva a conversão. Arquivo quebrado nunca derruba o jogo: guarde uma cópia, avise e comece novo.
- Passo a passo em `docs/arquitetura/arquivo-salvo.md`.

## Testes
- Não há testes unitários: o dono confere jogando. Não crie testes sem pedido.
- Ficam o robô (`make balance`) e a partida longa, em `testes/horas/`. As metas de ritmo estão em `src/configuracao/partida/metas-de-ritmo.ts`: não as afrouxe para passar.

## Registro
| O que foi feito | Onde |
|---|---|
| tópico do roadmap | `docs/historico/progresso/PROGRESSO_ROADMAP_N.md` |
| correção, ajuste ou pedido avulso | `docs/historico/progresso/melhorias/`, com `make melhoria T="título"` |
| medição, foto, relatório | `docs/historico/progresso/relatorios/` |

- Registre na mesma tarefa e rode `npm run progresso:check`. O formato está em `docs/historico/progresso/README.md`.
- Em **Verificação**, só o que foi mesmo rodado ou visto. O que faltou vai em **Pendente**.
- `PROGRESSO_ROADMAP.md` é gerado pelo script. Não edite à mão.

## Jeito de trabalhar
- Uma mudança por vez, pequena e funcionando. Não misture arrumação com função nova no mesmo commit.
- Trabalhando por um roadmap, faça um tópico por vez e só o que ele lista. Precisou de mais, explique e peça aprovação.
- Commits curtos: `feat:`, `fix:`, `refactor:`, `balance:`, `docs:`, `test:`.
- Solução provisória leva `TODO(motivo)` e entra na lista de pendências da resposta.
- Nunca apague modelos, sons ou arquivos antigos sem pedir. Não mude preço sem pedido.
- Com duas IAs ao mesmo tempo, leia `docs/historico/REGRAS-DUAS-IAS.md` antes do primeiro commit.
