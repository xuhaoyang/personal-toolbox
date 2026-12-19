# 模型选择指南
本机 http://127.0.0.1:18762/ ，重启后可直接打开 public/index.html，或双击 start.command 恢复网址。仅独立 nginx，无系统计划任务。停止本实例可在本目录运行 nginx -p "$PWD/" -c nginx.conf -s quit 。

## 每日更新
本目录 data.json 为唯一数据源。对照 history 最新快照，先核实官方型号、套餐地区和用量窗口，再查对应模型的 AA 详情表 Further details，记录同版指数与分钟数。未提供的数据用 null，不从相近型号或档位补齐。Claude 使用 Default Fallback。Kimi 主表未标档，待确认具体档位。checked 为新加坡核验时间，部分来源不可用时保留原时间并在页面标明缺项。

- groups 每项为名称、AA slug、Codex Standard 每百万未缓存输入 / 缓存输入 / 输出 credits、各档位的 [分数,分钟]。仅 GPT 有 credits。API 参考价放在 profiles.api，单位为美元每百万输入 / 输出，不换算包月扣量。
- plans 定义可选入口。profiles.access 只列包含此模型的套餐或明确选择的 API。Claude Pro 不含常规 Fable 用量。profiles 还记录起步档、场景、成本、建议、额度规则、reports 个案键和 links 来源键。用户实测标清日期、任务、套餐、起始读数或缺失项，不能当作官方规则。
- subscriptions 记录 OpenCode 与 Command Code 的个人套餐，暂仅将 Flash 1214 接入选型，选择任意一档时优先用于复杂编程和批处理。fee 为月费，flash 为仅用 Flash 1214 时的 5 小时 / 周 / 月用量上限，requests 为官方 5 小时估计请求数，fast 和 pro 为对照型号月额。全部金额单位为美元。核对各档按模型表、重置时间、超额与接入规则，不能从 API 价格推算额度。
- tasks 为任务名、操作建议、各模型优先顺序。模板 levelFor 对不同任务调整起步档。无勾选时展示选型参考。增加模型时同步更新构建白名单和所有任务顺序。

- estimates 供 #quota 标签使用。token-panel.html 和 token-estimates.js 在构建时内嵌。中间数值单位为百万 token，参考数据与核实时间保存在 data.json。metered.rate 顺序为每百万新输入 / 缓存读 / 输出，按套餐内费率和 tiers 对应额度换算。OpenCode 实测独立展示。订阅数据更新时一并检查来源、窗口、样本条件和适用入口，避免把加购、API 直接当作内含额度。无周限或月限的折算只能用于安排进度。用同样的 NODE_PATH 运行 node history/quotas.cjs 检查切换、不同场景、筛选和窗口计算。升级前备份在 history/pre-token-tab/。

运行 node build.mjs 校验并原子替换 public/index.html，同一分钟只保存第一份快照。刷新网页检查五类推荐、起步档与最高分、套餐过滤和两个计算器。浏览器冒烟测试为 history/check.cjs，需在本机有 Chrome 并能通过 NODE_PATH 加载 playwright-core。用 curl -fsS http://127.0.0.1:18762/ | cmp - public/index.html 对比。无需重载 nginx。回退时复制同结构快照到 data.json 后重建，旧结构对应源码已保存至 history/pre-research/。

## 个人工具箱发布
model-guide-source 是工具箱仓库内的普通目录，源码和数据随外层仓库提交。pages 是独立 Git 仓库，远端 https://github.com/xuhaoyang/personal-toolbox ，GitHub Pages 使用 main 根目录，发布时单独提交和推送。

沿用 09:00 Orca 任务。发生变化时交由原 worker，在本目录维护唯一 data.json，再运行 ./publish.command。它生成本地 public/index.html 和公开 preview/，仅复制两份 HTML 到 pages 并显示差异。公开版套餐默认全关闭，本地默认只勾选 Plus 和 Kimi。公开文本仅写可公开资料，禁止在 data.json 添加私人数据。人工复查 git diff 和两份完整产物，确保没有账户、路径、聊天、密钥或无关内容。审核通过才运行 ./publish.command --push。无变化时跳过提交，若推送中断需先核对本地与远端提交后再恢复，禁止强推。

通过 gh api repos/xuhaoyang/personal-toolbox/pages/builds/latest 核对 built 与提交号。匿名 curl -qfsSL https://xuhaoyang.github.io/personal-toolbox/ 和该地址下 model-guide/，分别与 preview/index.html 和 preview/model-guide/index.html 比较，并检查本机网址。无需新调度。新增工具须单独审核并扩展发布脚本中的白名单。
