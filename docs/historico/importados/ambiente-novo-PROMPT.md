Leia public/audio/ambiente-novo/LEIA.md, o tópico 59 do ROADMAP.md e src/audio/ambience.ts.

Se o tópico 52 (área limpa) ainda não estiver pronto, não escreva código agora: mova os arquivos para o lugar deles, copie a licença e anote no tópico 59 que o ambiente segue o LEIA.md. Se já estiver pronto, faça tudo:

1. Mova os arquivos para public/audio/ no padrão do projeto e tire o ambiente provisório.
2. Ponha as duas tabelas do LEIA.md em src/config/, sem número solto no código.
3. Troque o volume aos poucos, em 2 s, quando uma área é limpa. Nada entra ou some de repente.
4. Carregue cada som contínuo só quando for usar. No máximo 7 contínuos ao mesmo tempo, dentro do limite de 24 vozes. Se lotar, os sons de vez em quando são os primeiros a sair.
5. Na pausa, o ambiente cai para 40%. Com a janela em segundo plano, para.
6. Ao carregar um jogo salvo, o ambiente já começa no ponto certo.
7. Se scripts/check-audio.ts só aceitar WAV nessa pasta, inclua OGG.
8. Copie a licença para public/audio/LICENSES.md, apague a pasta ambiente-novo, rode make audio e os testes, e registre no progresso.
