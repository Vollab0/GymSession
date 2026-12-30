#!/usr/bin/env bash
# Lance tous les tests et échoue si l'un d'eux signale un problème
cd "$(dirname "$0")" && mkdir -p sortie || exit 1
ko=0
for t in [1-8]_*.py; do
  echo "== $t"
  if ! out=$(python3 "$t" 2>&1); then ko=1; fi
  echo "$out"
  if grep -qE "Traceback|IDENTIQUE False|(erreurs JS|problèmes de traduction): \[[^]]" <<< "$out"; then ko=1; echo "^^ PROBLÈME dans $t"; fi
done
exit $ko
