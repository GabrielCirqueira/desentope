# Padrão do código

Vale para todo arquivo de `src/`, `testes/` e `scripts/`. O exemplo pronto está em `docs/reforma/exemplo/`: é o antigo `config/regions.ts` (253 linhas com tipos, preços, cores, leitura de mapa e plantio juntos) dividido em 8 arquivos, com os mesmos dados.

## 1. Onde fica cada coisa

O jogo tem 9 camadas. O **mesmo assunto tem o mesmo nome em todas**: o gancho está em `configuracao/ferramentas/gancho`, `regras/ferramentas/gancho` e `desenho/ferramentas/gancho`.

| Camada | Era | O que tem |
|---|---|---|
| `src/configuracao` | `config` | números, preços, cores, tabelas. Nada de regra |
| `src/regras` | `sim` | o que acontece no jogo. Não sabe que existe tela |
| `src/desenho` | `render` | o que aparece em 3D |
| `src/interface` | `ui` | painel durante o jogo, telas e estilos |
| `src/som` | `audio` | sons e músicas |
| `src/entrada` | `input` | teclado, mouse e controle |
| `src/textos` | `locales` | tudo que a pessoa lê |
| `src/plataforma` | `platform` | arquivo salvo e o que muda entre navegador e PC |
| `src/aplicacao` | `app` | abre o jogo e liga as partes |

Quem pode usar quem não muda:

| Camada | Pode usar |
|---|---|
| `configuracao` | nada |
| `regras` | `configuracao` |
| `desenho`, `som` | `regras` (só ler), `configuracao` |
| `interface` | `regras` (só ler), `configuracao`, `textos` |
| `entrada`, `plataforma` | os tipos de `regras` |
| `aplicacao` | todas |

- Importação sempre pelo atalho: `#regras/lodo/lodo`. Nunca `../../`. Só `.json` e `.css` usam caminho relativo.
- Até **12 arquivos por pasta**. Passou, crie subpasta por assunto.
- Nada de arquivo `index.ts` que só repassa os outros, nem de pasta `utils`, `helpers`, `comum` genérica na raiz de uma camada.

## 2. Nomes

- **Tudo em português, sem acento:** arquivo, função, variável, tipo, campo. `criarReservaDeInstancias`, não `criarPool`.
- As palavras vêm do `docs/reforma/glossario.csv`. A mesma coisa tem sempre o mesmo nome. Palavra nova entra lá primeiro.
- Função começa com verbo no infinitivo: `venderCarga`, `lerMapa`, `criarPainel`.
- Pergunta que responde sim ou não: `ehAlvo`, `temLodo`, `estaPresa`, `podeVender`.
- Unidade no nome quando houver dúvida: `alcanceEmMetros`, `segurarPorSegundos`. Dinheiro é `preco` ou `dinheiro`.
- Constante de configuração em maiúsculas: `COR_DO_LODO`. Tipo com inicial maiúscula: `LugarVazio`.
- Arquivo em minúsculas com hífen, dizendo o que faz: `ler-mapa-da-regiao.ts`.
- Sem abreviação e sem letra solta. Exceções: `x`, `y`, `z`, `i` em laço curto e `id`.
- O palpite da ferramenta de nomes é só um começo. `EstadoDeJogo` vira `EstadoDoJogo`; `alvoDeMira` vira `alvoNaMira`.

### O que continua em inglês

| O quê | Por quê |
|---|---|
| O que vem do Three.js, do navegador e do Node | não é nosso |
| **Códigos entre aspas que saem do código**: ids de ferramenta, material, região, loja, raro e conquista; nomes de modelo, som e ícone; partes de modelo (`stand`, `grate`); chaves de texto (`region.plaza`); campos de `.json`; endereços (`?camera=`); nomes no armazenamento local | estão no arquivo salvo, em `public/` ou nos modelos. Trocar quebra partida antiga e o pacote de modelos novos |
| Chave de tabela que é um desses códigos: `{ rake: 1 }` | é o código, não um nome |
| O formato do arquivo salvo, em `src/plataforma/partida-salva/` | ver o item R14 |

Código entre aspas que **só vive dentro do código** passa para português: tipo de evento (`'sold'` vira `'vendeu'`), tipo de alvo, estado interno. Confira antes se ele não aparece no arquivo salvo, em `public/` ou num texto montado, como `` `repair.${tipo}` ``.

## 3. Tamanho e forma

| Coisa | Limite | Mire em |
|---|---|---|
| Arquivo de código | 200 linhas | 80 a 150 |
| Tabela pura, sem função | 400 linhas | |
| Estilo `.css` | 250 linhas | |
| Função | 50 linhas | 20 |

- **Um assunto por arquivo.** Se precisa de "e" para dizer o que ele faz, são dois.
- Na `configuracao`, separe: o tipo, a tabela, a leitura de dado de fora e a aparência.
- Função que cria algo (`criarPainel`) monta e junta; cada parte de dentro vira função fora dela, com nome. Não esconda 80 linhas numa função dentro da outra.
- Prefira sair cedo (`if (!alvo) return;`) a encaixar `if` dentro de `if`.
- Condição comprida ganha nome: `const completo = ...; if (!completo) ...`.
- Nada de conta esperta numa linha só. Quebre em passos com nome.
- Número solto vai para `configuracao`, com nome.
- Não crie camada, classe ou "gerente" sem necessidade. Dividir não é complicar: quem chama continua lendo uma linha.
- Nada de `any`, `@ts-ignore`, `!` ou regra do Biome desligada.

## 4. Comentários

- A **primeira linha** do arquivo diz, em português, para que ele serve.
- Comentário explica o porquê ou uma armadilha. Se repete o código, apague.
- Tire número de lote, tópico e item (`lote 10, tópico 184`, `F31`): quem lê não sabe o que é. Se o motivo importa, escreva o motivo.
- O comentário fica em cima da função de que fala. Há 13 lugares em que ele ficou preso à função errada: conserte ao passar.

## 5. O que nunca muda nesta reforma

O jogo. Estas trocas parecem inocentes e **não são**:

| Cuidado | Por quê |
|---|---|
| Ordem das chamadas de sorteio | a mesma semente tem de dar a mesma partida |
| Ordem de itens em listas e tabelas | sorteio, arquivo salvo e tela dependem dela |
| Ordem dos passos dentro de `passo.ts` | muda a partida |
| Ordem de `@import` nos estilos | a última regra ganha |
| Conta com vírgula "simplificada" (`a * b * c` virar `a * (b * c)`) | muda a última casa e a partida se afasta |
| Criar objeto ou lista dentro do ciclo de cada quadro ao dividir função | vira engasgo |
| Campo lido por texto: `estado[chave]`, `Object.entries`, `JSON.parse(...) as Tipo` | o TypeScript não avisa. Procure esses casos antes de trocar nome de campo |

Defeito encontrado no caminho **não é corrigido aqui**: anote em `docs/reforma/defeitos-achados.md` e siga.
