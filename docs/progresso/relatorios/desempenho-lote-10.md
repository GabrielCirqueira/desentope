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
