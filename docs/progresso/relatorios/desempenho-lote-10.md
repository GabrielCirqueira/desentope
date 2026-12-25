# Desempenho do lote 10 (feira e parque)

24/12/2026, RX 7600, Chrome sem janela, nível normal, `ANGLE=d3d11`. **Só amostras de foto**, não a tabela
dos 3 níveis pedida no tópico 198.

| Cena | Quadros | Desenhos | Triângulos |
|---|---|---|---|
| Praça (lote 9, volta de 30 s) | 5,0 ms por quadro | 251 | 790 mil |
| Feira com as 8 barracas e gente | 60 fps | 130 | 333 mil |
| Parque sujo | 60 fps | 78 | 269 mil |
| Parque com as 18 plantas | 60 fps | 216 | 494 mil |

- A troca de região foi medida no tópico 184: 50 trocas sem crescer a memória de geometria e texturas.
- O parque cheio de plantas passa da meta de triângulos do PC simples (350 mil); as árvores são modelos
  leves da pasta leve, mas não houve medição nos níveis mínimo e baixo.

**Não medido:** `make medir` nos 3 níveis, quatro horas do robô trocando de região, abrir direto no parque,
e o tamanho final do pacote.

## Medição nos três níveis (25/12/2026)

RX 7600, Chrome sem janela, 1600×900 (o leve usa 1360×765), 30 s de volta fixa, 0 erros no console.
Colunas: mediana, 99% e pior quadro em ms; quadros por segundo sem teto; triângulos; chamadas de desenho.

| Tela | Nível | Mediana ms | 99% ms | Pior ms | fps | Triângulos | Chamadas |
|---|---|---|---|---|---|---|---|
| Praça | alto | 4,7 | 6,1 | 6,9 | 213 | 1,10 mi | 278 |
| Praça | normal | 4,3 | 5,8 | 7,1 | 233 | 825 mil | 285 |
| Praça | leve | 4,1 | 5,7 | 6,6 | 244 | 572 mil | 253 |
| Feira | alto | 4,0 | 5,4 | 6,1 | 250 | 713 mil | 192 |
| Feira | normal | 3,5 | 4,7 | 5,3 | 286 | 554 mil | 177 |
| Feira | leve | 3,2 | 4,4 | 5,2 | 313 | 516 mil | 162 |
| Parque | alto | 4,2 | 5,5 | 6,4 | 238 | 681 mil | 217 |
| Parque | normal | 3,8 | 5,2 | 5,9 | 263 | 592 mil | 193 |
| Parque | leve | 3,5 | 4,6 | 5,3 | 286 | 569 mil | 198 |

- **Tempo por quadro:** o pior quadro de todas as linhas é 7,1 ms, folgado para os 16,7 ms de 60 fps nesta placa.
- **Metas do `CLAUDE.md`:** as chamadas de desenho passam de 200 só na praça (253 a 285) e no parque em alto (217). Os triângulos passam de 350 mil em todas as linhas (de 516 mil a 1,1 milhão). Isso só pesa em PC fraco, e eu não medi nenhum.
- **Pacote:** `make size` não mostrou o total (`dist`), só as maiores pastas: `models/piles` 7,9 MB, `audio/music` 7,8 MB, `models/scenery` 5,9 MB.

