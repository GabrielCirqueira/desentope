Leia public/icons/3d/LEIA.md. São os ícones coloridos do jogo, feitos dos modelos 3D. Coloque nas telas que já existem.

1. Crie um mapa único, em src/config/, ligando os códigos do jogo (melhorias, ferramentas, áreas, raros, lixos) aos arquivos. Os nomes dos arquivos são os mesmos dos modelos .glb. Se algum código não tiver ícone, me avise, não invente.
2. Troque os ícones de melhorias, ferramentas e materiais na loja e no HUD, e as miniaturas dos raros na coleção: rares/ para os achados e rares-locked/ para os que faltam. Mantenha em SVG os ícones simples da interface e as miras.
3. Tamanho mínimo na tela: 40 px; ferramentas compridas, 48 px. Não coloque outra borda nem sombra, a imagem já tem.
4. Carregue sob demanda ao abrir cada tela, menos os do HUD. Texto alternativo com o nome traduzido.
5. Alcance (upgrades/reach), pegador, rastelo e soprador ficam prontos para o tópico 54; areas/ para a barra e o mapa do tópico 55. Anote isso nesses tópicos do ROADMAP.md, sem adiantar o código deles.
6. Apague os ícones e as miniaturas antigas que ficarem sem uso, junto com o código que as gerava, se nada mais usar. Rode make check, tire capturas da loja e da coleção em 1280 × 720 e registre no progresso.
