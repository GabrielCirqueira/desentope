# Estilo visual
A cara do jogo: o que manter ao criar um modelo, uma tela ou uma imagem.

## A ideia
3D colorido e estilizado: formas simples, cor viva e cantos arredondados, sem imitar foto. As pessoas têm proporção de adulto (6,5 a 7 cabeças de altura; o Léo, 5,5), olho pequeno e boca fechada; a roupa é colorida, mas gasta. O começo é coberto de lodo, mas nunca cinza e triste. Cada área limpa devolve cor, flores e gente.

![A praça montada com os modelos](../../art/previews/scene_mid.png)

## As cores
| Uso | Cor | Código |
|---|---|---|
| ferramentas e máquinas | amarelo | #F5B52E |
| avisos | laranja | #F2652B |
| loja e barraca | azul | #2F7FD1 |
| perigo e cancelar | vermelho | #D8413A |
| folhas e árvores | verde | #7DA23C |
| calçada | bege | #D3CDBF |
| metal e bueiro | grafite | #3A3F47 |
| água suja | verde escuro | #3C5A50 |
| água limpa | azul claro | #4FB3C8 |
| raros | dourado | #FFD45C |

As cores das telas têm nome em `src/interface/estilos/base/cores-e-letras.css`. As dos modelos saem de uma paleta única, em `art/geradores/comum/`.

## Modelos
- Medidas em metros, origem na base, frente para o mesmo lado.
- Uma cor por material, sem textura de foto.
- Silhueta que se reconhece de longe. Ferramentas e raros um pouco exagerados.
- Nenhuma marca real em rótulo, placa ou carro.
- Nome em inglês, minúsculo, com hífen: `trash-bag-black`. As partes que se mexem ficam separadas e com nome: `ramp`, `grate`, `bin`.

### Limite de triângulos
| Tipo | Limite |
|---|---|
| lixo | 900 |
| raro | 5.000 |
| ferramenta | 10.000 |
| cenário | 6.000 |
| peça de destaque | 20.000 |
| peça do mapa | 1.500 |
| enfeite | 2.500 |
| objeto grande | 1.000 |
| monte | 6.500 |
| sujeira | 500 |
| ralo | 3.700 |

Algumas peças da reabertura, da feira e do parque têm limite próprio. `make models` confere todos.

## Telas
- Letras gordas, contorno escuro, placas coloridas.
- Medidas em `--u`, que cresce com a janela.
- Um botão principal por tela.
- Tudo tem de funcionar com mouse, teclado e controle.

O desenho aprovado de cada tela está em `art/design/`, e `make comparar` o põe ao lado do jogo.

## Câmera
Primeira pessoa, com a ferramenta no canto direito e campo de visão de 75 graus. O tremor é pequeno, só em pancada, e dá para desligar.

## Acessibilidade
- Informação nunca depende só da cor: tem forma ou texto junto.
- Há opções para reduzir brilhos, tirar o tremor e aumentar a interface.
- Contorno forte nos raros vem ligado.
