# 个人工具箱

唯一数据源和维护说明见 model-guide-source/data.json 与 model-guide-source/README.md。源码和公开页面共同保存在 https://github.com/xuhaoyang/personal-toolbox ，GitHub Pages 发布 main 分支的 docs/ 目录。运行 model-guide-source/publish.command 准备更新，核对差异后加 --push 发布。

## UI 主题

根目录 `themes/` 保存 10 套可交互样式 Demo。`index.html` 与 `themes.css` 构成主题选择页，`soft-canvas.css` 是模型选择指南当前使用的第 5 套「柔和卡片」主题。运行 `node model-guide-source/build.mjs` 会将该主题内嵌到本地与公开单文件页面，并把主题库复制到 `model-guide-source/public/themes/`。
