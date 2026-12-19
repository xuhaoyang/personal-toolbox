#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
node build.mjs
src="$PWD/preview"
cd ../pages
[[ "$(git remote get-url origin)" == 'https://github.com/xuhaoyang/personal-toolbox.git' && "$(git branch --show-current)" == main ]]
[[ "$(git ls-files)" == $'index.html\nmodel-guide/index.html' ]]
git diff --cached --quiet
for page in index.html model-guide/index.html; do
 if ! cmp -s "$src/$page" "$page"; then
  git diff --quiet -- "$page" || { echo "请先检查本地修改 $page"; exit 1; }
  cp "$src/$page" "$page"
 fi
done
git diff --check
if [[ "${1:-}" != --push ]]; then
 git diff -- index.html model-guide/index.html
 exit 0
fi
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' fetch origin main
[[ "$(git rev-parse HEAD)" == "$(git rev-parse origin/main)" ]] || { echo "请核对远端和本地历史"; exit 1; }
if git diff --quiet; then echo '无变更'; exit 0; fi
git add -- index.html model-guide/index.html
git commit -m '更新个人工具箱模型指南'
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin main
