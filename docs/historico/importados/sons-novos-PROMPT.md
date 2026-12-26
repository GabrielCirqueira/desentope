Leia public/audio/sfx-novos/LEIA.md e o tópico 59 do ROADMAP.md. Troque os sons provisórios pelos novos.

1. Os sons já foram escolhidos: use todos os arquivos da pasta.
2. Mova os arquivos para public/audio/sfx/<grupo>/ seguindo o padrão do projeto e atualize src/config/sounds.ts. Troque só os provisórios que têm substituto aqui e me diga quais sobraram.
3. Sons curtos: sorteie a variação sem repetir a última e varie o tom entre 0,94 e 1,06. Não varie o tom de loja/comprar, achados/raro, lavar/limpo e ralo/area_limpa. Ao catar vários de uma vez, no máximo 3 sons juntos, com o tom subindo um pouco.
4. Sons contínuos: entram em 0,12 s e saem em 0,2 s, sem reiniciar enquanto a ação continua.
5. Passos: um som por passada, ligado à velocidade do personagem e ao piso. Nada de passo parado ou no ar.
6. Não normalize de novo.
7. Copie a licença do LEIA.md para public/audio/LICENSES.md, apague a pasta sfx-novos, rode make audio e os testes, e registre no progresso.
