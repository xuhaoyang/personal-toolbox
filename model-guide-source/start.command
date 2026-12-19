#!/bin/zsh
cd "${0:A:h}" || exit 1
if ! curl -fsS http://127.0.0.1:18762/ | grep -q '模型选择指南'; then
 /opt/homebrew/bin/nginx -p "$PWD/" -c nginx.conf -e "$PWD/logs/error.log" || exit 1
fi
