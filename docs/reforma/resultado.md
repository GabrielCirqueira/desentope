# Resultado da reforma do código

O antes é a marca `antes-da-reforma-do-codigo`; o depois é a marca `codigo-arrumado`. O jogo é o mesmo.

## O que `medir.py` conta

| | Antes | Depois |
|---|---|---|
| Arquivos grandes | 44 | 0 |
| Funções grandes | 28 | 0 |
| Pastas cheias | 10 | 0 |
| Arquivos sem explicação | 194 | 0 |
| Importações relativas | 1.929 | 0 |
| Nomes em inglês | 12.577 | 0 |
| Campos em inglês que são código guardado | 1.401 | 805 |
| Círculos no projeto | 0 | 0 |

Os 805 campos que sobraram ficam em inglês de propósito: são gravados em arquivo. O motivo está em [codigos-em-ingles.md](../arquitetura/codigos-em-ingles.md).

## Tamanho do código

| Em `src/` | Antes | Depois |
|---|---|---|
| Arquivos `.ts` | 397 | 544 |
| Linhas por arquivo, em média | 88 | 73 |

## O jogo pronto

| | Antes | Depois |
|---|---|---|
| Pacote do navegador | 788 arquivos, 60,5 MB | 788 arquivos, 60,7 MB |
| Instalável do Linux | 158 MB | 158 MB |

## Quadros por segundo

Mesma rota, mesma placa (Radeon RX 7600), sem teto de quadros. O antes está em [quadros-antes.txt](retrato/quadros-antes.txt).

| Nível | Antes | Depois | Triângulos antes | Depois | Chamadas antes | Depois |
|---|---|---|---|---|---|---|
| Alta | 147 a 151 | 189 | 854 mil | 876 mil | 214 | 212 |
| Normal | 169 a 175 | 217 | 644 mil | 653 mil | 187 | 188 |
| Leve | 196 a 200 | 250 | 359 mil | 356 mil | 125 | 124 |

Não ficou mais lento. O ganho não deve ser creditado à reforma: a medição varia com o que mais estiver aberto no computador.

## O jogo continua igual

- **Telas:** as 43 cenas fotografadas saíram iguais às de antes.
- **Regras:** as partidas do robô, os textos salvos, os sons e a lista de arquivos do pacote saíram iguais aos de antes.
- **Robô:** 24 de 24 testes de ritmo passaram.
- **Pacote do Linux:** aberto sem janela por 1 minuto, fechado e reaberto. A partida voltou igual, sem erro e sem arquivo faltando. Sem placa de vídeo o jogo anda devagar: esse minuto valeu 5 segundos de partida.
- **O dono jogou** em 26/12/2026 e não viu nada quebrado.

## O que não deu para provar

- **Modelos gerados de novo.** As receitas de `art/` mudaram de pasta e de nome, mas a comparação dos modelos antigos com os novos não foi feita: o Blender usado no teste (3.6) não tem partes que as receitas pedem, e não saiu nenhum modelo de nenhum dos dois lados. Os modelos do jogo, em `public/`, não foram tocados.
- **A partida inteira.** Ninguém jogou do começo ao fim depois da reforma.
