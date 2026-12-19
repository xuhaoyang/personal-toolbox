# 模型选择指南
本机 http://127.0.0.1:18762/ ，重启后可直接打开 public/index.html，或双击 start.command 恢复网址。仅独立 nginx，无系统计划任务。停止本实例可在本目录运行 nginx -p "$PWD/" -c nginx.conf -s quit 。

## 每日更新
本目录 data.json 作为数据源。对照 history 最新快照，按 links 检查官方公告和个人版 Codex 标准费率。逐个查看 https://artificialanalysis.ai/models/ 加 slug 的详情表，核实同版指数与分钟数，避免搜索摘要混入旧版。更新 checked 为新加坡核验时间。部分来源不可用时保留原时间和数据，并在页面标注缺项。
groups 每项为名称、slug、每百万未缓存输入/缓存输入/输出 credits 数组（Kimi 为 null）、各档位的 [分数,分钟]。tasks 为任务、组名、档位、标题、建议。watch 记录未确认订阅及新版本，仅在用户确认后再调整白名单与推荐。历史 1204 未核实。
运行 node build.mjs 校验并原子替换 public/index.html，同一分钟只保存第一份快照。刷新网页，检查四类推荐与额度计算，使用 curl -fsS http://127.0.0.1:18762/ | cmp - public/index.html 对比。无需重载 nginx。回退时复制选定快照到 data.json 后重建。

## 个人工具箱发布
工具箱根目录 /Users/xuhaoyang/D-Dev/AI/small-ai-tools/常用工具(Ai) 下 model-guide-source 指向本目录。pages 是独立 Git 仓库，远端 https://github.com/xuhaoyang/personal-toolbox ，GitHub Pages 使用 main 根目录。外层仓库和 Home 都不推送。

沿用 09:00 Orca 任务。发生变化时交由原 worker，在本目录维护唯一 data.json，再运行 ./publish.command。它生成本地 public/index.html 和公开 preview/，仅复制两份 HTML 到 pages 并显示差异。公开版套餐默认全关闭，本地默认全开。公开文本仅写可公开资料，禁止在 data.json 添加私人数据。人工复查 git diff 和两份完整产物，确保没有账户、路径、聊天、密钥或无关内容。审核通过才运行 ./publish.command --push。无变化时跳过提交，若推送中断需先核对本地与远端提交后再恢复，禁止强推。

通过 gh api repos/xuhaoyang/personal-toolbox/pages/builds/latest 核对 built 与提交号。匿名 curl -qfsSL https://xuhaoyang.github.io/personal-toolbox/ 和该地址下 model-guide/，分别与 preview/index.html 和 preview/model-guide/index.html 比较，并检查本机网址。无需新调度。新增工具须单独审核并扩展发布脚本中的白名单。
