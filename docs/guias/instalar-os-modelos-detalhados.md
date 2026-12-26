# Instalar os modelos detalhados
O pacote `modelos-detalhados.zip` foi preparado antes da arrumação do código. As instruções dele valem, mas citam caminhos que mudaram. Este guia traduz.

**Já foi feito, em 26/12/2026** (melhoria 32), de um jeito diferente do pacote: o dono pediu os detalhados num nível novo, o **Ultra**, sem mexer em Leve, Normal e Alto. No mesmo dia, o pacote `corrige-fachadas.zip` pediu os detalhados também no Normal e no Alto (melhoria 34). Os ícones do pacote não entraram, porque trocariam os de todos os níveis. Depois, `tres-niveis.zip` deu um conjunto a cada nível e tirou o Alto (melhoria 38). O guia fica para quando vier outro pacote assim.

## O pedido para o Claude Code
Extraia o pacote, abra o `PROMPT-MODELOS-DETALHADOS.md` dele e cole o texto com esta frase na frente:

> Os caminhos deste texto são antigos. Use a tabela de docs/guias/instalar-os-modelos-detalhados.md para achar os de hoje.

## Os caminhos
| No pacote | Hoje |
|---|---|
| `check-models` | `scripts/conferir/modelos.ts` |
| `config/quality.ts` | `src/configuracao/qualidade/niveis.ts` |
| `config/models.ts` | `src/configuracao/cena/modelos.ts` e `src/configuracao/cena/pastas/` |
| `render/layout-view.ts` | `src/desenho/regioes/mapa.ts` |
| a pasta de relatórios, dentro de "docs/progresso" | `docs/historico/progresso/relatorios/` |
| `docs/` do pacote | `docs/referencia/` |
| `art/detalhe` | `art/geradores/`, numa pasta nova |

## Passo a passo
| Passo do pacote | Onde se mexe |
|---|---|
| 1. Copiar e conferir | `scripts/conferir/modelos.ts`: as pastas novas e os limites. As pastas novas entram em `public/` |
| 2. Material com cor por vértice | `src/desenho/ambiente/materiais/paleta.ts` e `src/desenho/ambiente/materiais/material-da-superficie.ts`. Os efeitos de lama, brilho e sumir estão em `src/desenho/ambiente/materiais/trechos-do-sombreador.ts` |
| 3. Níveis | `src/configuracao/qualidade/niveis.ts`: `DirecaoDosModelos` só aceita `models` e `models-light`, e só há uma pasta por nível. Falta a de longe |
| 3. Baixar só um par | `src/desenho/cena/modelos/carregador.ts` e `src/aplicacao/abertura/modelos-usados.ts` |
| 4. Lixo, montes e grandes | `src/desenho/cena/instancias/reserva-de-instancias.ts` e `src/configuracao/qualidade/distancia-de-desenho.ts` |
| 5. Mapa com perto e longe | `src/desenho/regioes/mapa.ts` e `src/desenho/regioes/juntar-pecas.ts`, que hoje une as peças em blocos |
| 6. Moradores | `src/desenho/moradores/multidao.ts` e `src/desenho/moradores/uma-pessoa.ts` |
| 6. Medir | `make medir`, antes e depois |
| 7. Registrar | `docs/historico/progresso/relatorios/` |

## O que pode dar errado
- **Luz.** A sombra gravada é calculada para cada ponta de cada modelo. Modelo novo no mapa pede `make luz`, e mais tamanho em `public/baked/`.
- **Partes com nome.** Portas, tábuas, braços e o ponteiro da balança são achados pelo nome dentro do modelo. Faltou um, a peça não se mexe, sem erro.
- **Encaixes.** `stand`, `slot-01` e outros precisam estar no mesmo lugar.
- **O mapa unido.** `src/desenho/regioes/juntar-pecas.ts` junta as peças paradas para gastar menos. Trocar perto e longe peça a peça vai contra isso: meça cedo.
- **Fotos.** Os ícones do pacote substituem os de mesmo nome. Confira a prateleira, a barraca e os retratos.

## Conferir
1. `make models`, `make check` e `make balance`. O robô tem de dar **os mesmos tempos**: modelo não muda regra.
2. `make medir` nos três níveis. O nível Leve não pode mudar nada.
3. O programa do Linux aberto, com o tamanho novo anotado.
