#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
node build.mjs
src="$PWD/preview"
cd ..
[[ "$(git remote get-url origin)" == 'https://github.com/xuhaoyang/personal-toolbox.git' && "$(git branch --show-current)" == main ]]
[[ "$(git ls-files docs)" == $'docs/.nojekyll\ndocs/index.html\ndocs/model-guide/index.html' ]]
git diff --cached --quiet -- docs/index.html docs/model-guide/index.html
for page in index.html model-guide/index.html; do
 if ! cmp -s "$src/$page" "docs/$page"; then
  git diff --quiet -- "docs/$page" || { echo "请先检查本地修改 docs/$page"; exit 1; }
  cp "$src/$page" "docs/$page"
 fi
done
git diff --check -- docs/index.html docs/model-guide/index.html
if [[ "${1:-}" != --push ]]; then
 git diff -- docs/index.html docs/model-guide/index.html
 exit 0
fi
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' fetch origin main
[[ "$(git rev-parse HEAD)" == "$(git rev-parse origin/main)" ]] || { echo "请核对远端和本地历史"; exit 1; }
if git diff --quiet -- docs/index.html docs/model-guide/index.html; then echo '无变更'; exit 0; fi
git add -- docs/index.html docs/model-guide/index.html
git commit -m '更新个人工具箱模型指南'
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin main
