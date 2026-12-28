# Conferir e publicar
O que rodar antes de um commit, antes de uma versão e para gerar o programa.

## Antes de todo commit
```bash
make check
```
Confere tipos, escrita, limites de tamanho, nomes, luz gravada e links dos documentos. Leva menos de meio minuto. **E abra o jogo**: nada disso vê se ficou bonito.

## Conforme o que mudou
| Mudou | Rode |
|---|---|
| preço, tempo, regra | `make balance` |
| algo que se vê | `make medir`, antes e depois |
| painel ou tela | `make tamanhos` |
| modelo | `make models`, e `make luz` se é do mapa |
| som | `make audio` |
| arquivo salvo | `npx vite-node scripts/conferir/salvar-no-meio.ts` |

## Uma versão nova
1. Todos os comandos da tabela passando.
2. A versão final, e o tamanho dela:

```bash
make build
```

3. Ver a versão final aberta, que é diferente da de desenvolvimento:

```bash
make preview
```

4. O programa do Linux, em `dist-linux/`:

```bash
make pacote-linux
```

5. Abra o programa, jogue um minuto, feche e abra de novo. A partida tem de voltar.
6. Marque a versão com `git tag`.

## O navegador
A pasta `dist/` é um site pronto. Qualquer hospedagem de arquivos serve.

O jogo pode ficar numa subpasta do site, e não só na raiz. Por isso, caminho de imagem em arquivo `.ts` nunca começa com barra: `'ui/logo.webp'`, e não `'/ui/logo.webp'`. Nos `.css` a barra fica, porque o Vite a troca na montagem.

## A Steam
Os textos e as imagens estão em `docs/loja/`. A página precisa declarar que os sons foram gerados por inteligência artificial. Os códigos das conquistas são os de `src/configuracao/conquistas/conquistas.ts`.

## O registro
Uma melhoria ou um conserto se anota na mesma tarefa:

```bash
make melhoria T="título curto"
```

Escreva só o que foi mesmo rodado e visto. O que faltou conferir vai em "Pendente".

## Cuidados
- A versão final só leva os modelos pedidos por `src/aplicacao/abertura/modelos-usados.ts`. Modelo que aparece em desenvolvimento e some no pacote falta ali.
- Não rode duas medidas de desempenho ao mesmo tempo.
