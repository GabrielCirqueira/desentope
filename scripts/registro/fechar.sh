#!/bin/bash
# bash scripts/registro/fechar.sh F24 "o que foi feito"
# Confere a prova e o check, faz o commit, traz o que a outra cópia enviou, confere de novo e envia.
set -e
cd "$(dirname "$0")/../.."
# Antes de marcar o item: nada da outra cópia pode ir junto.
python3 scripts/registro/donos.py || { echo "NAO FECHOU"; exit 1; }
saida=$(python3 scripts/registro/falta.py feito "$1" 2>&1) || true
echo "$saida" | tail -25
echo "$saida" | grep -q "^$1 pronto" || { echo "NAO FECHOU"; exit 1; }
git add -A
git commit -qm "$1: $2" ${TRAILER:+-m "$TRAILER"}
git pull --rebase -q || { echo "CONFLITO: resolva guardando os dois lados, 'git rebase --continue', 'npm run check' e 'git push origin main'"; exit 1; }
npm run check >/dev/null 2>&1 || { echo "O check falhou depois de juntar com a outra cópia: conserte e só então envie"; exit 1; }
git push -q origin main
git log --oneline -1
