# 挂帐单源账本（debts ledger）

本文件是 LazyZCode 挂帐内容的**库内唯一权威单源**（2026-10-01 立账，goal `debts-ledger`，grill 五拍板 Q1）。旧位置（decisions.md 行内、spike 报告债面节、artifacts 本地底稿）从此只留指针，不承载现行状态。

**维护规则：**

1. 债变更（新记 / 清账 / 升格 / 触发）→ 即时同步本表，并按决策面家法同步 `docs/decisions.md` 相应行。
2. 关账留痕不删行：理据 + 日期 + 指针全保留（§3 已关账档案），防再议。
3. 版本入口 grill 前必核本表一遍，代替全仓考古（v031 拍板「初盘三条全假」教训的制度化解药）。
4. 引用历史底稿 `artifacts/gap-roadmap-2026-09.md`（本地产物，gitignored 不对外）条目时，必须连带核对其后入口节的收口补记，不能只读原始正文。
5. 本表无机器绊线（无 JSONL 消费者，不过度工程）；完整性靠维护规则 3 的人肉纪律 + doctor 既有巡逻面。

---

## §1 现役账（16 件）

### A 线 · 0.5.0 评估重评五项（决策 #42 / ADR-0034 钉死；输入清单底稿 = `docs/spikes/v040-m5-report.md` §8）

| # | 项 | 性质 |
|---|---|---|
| A1 | 密封 oracle check-2 改 glob 形式重封存（Node ≥22 语义；独立子代理 sealedBy 先例；重锚 = 评估集新版次）**已消费：v050 M0 N5（oracle-v3 六件，canary 双向、sealedUntouchedVerified=true，`docs/spikes/v050-m0-report.md`）；重锚半随 M2=全新任务集（决策 #50，M0 六任务＋oracle-v3 转开发材料）** | 已关账 |
| A2 | finish 门 headless 降阶满足路径——义务在无人值守语境的部分满足语义（本批新臂 0/18 宣称 done，19 次门拦中 12 次为交付已正确后的保守拦）**已拍板（2026-10-07，决策 #47）：ADR-0037 转正式——三禁边界＋classifyCause 具名收束；保守拦以归因实测 13 为决策口径（12 加注并存不改旧密封记录）；收束分类进 status/doctor 读面列为 M2 必落项** | 已关账（ADR 级拍板） |
| A3 | lz 腿评估设计复核：30 分预算 × 自宿主任务对新臂过紧（0/6 完成 vs 旧臂 6/6 宣称）；预算分级或任务瘦身二选一**已拍板（2026-10-07，决策 #48）：预算分级**——任务不变、lz 墙钟 30→45 分量级（开发集实测定值）、积分帽不动、评审/重跑额度单列 | 已关账（设计拍板） |
| A4 | gate 阈值复议素材：≥2/3 与「一项严格改善」在平局 + 零假完成形态下的解释（本批 = 正确交付平、假完成 0=0、成本 -43%）**已拍板（2026-10-07，决策 #49）：主门五条不动＋产品标准事前单列**（质量不劣＋收束 100%＋完成率 ≥1/2＋积分不升；不得称质量提升、不得事后降低原门） | 已关账（拍板） |
| A5 | oracle 判定器代次治理经验沉淀进 evaluation README（oracleJudge 标记 + --rejudge-oracle 通道）**已消费：v050 M0 N6（判读代次/重判通道/两层判定/独立性规则四要点入 scripts/evaluation/README.md）** | 已关账 |

### B 线 · 两件终拍（2026-10-01，grill Q3/Q4）

| # | 项 | 终拍结论 |
|---|---|---|
| B1 | H3R 高危步门去留 | **维持休眠 A 态，复验不排期、触发器化**。升格前置=网格复验误停归零（根解半已落地：v024-debt-bundle#N1 分段+词元序列匹配；词法绕过族已收口 v024-fix-round#N6/N7；复验未跑）。触发器 = ① 用户点名升格 B；② 首例无人值守高危误操作真实事故（届时复验+升格一起议）。理据：复验结论唯一消费者是升格拍板，无升格需求则复验无人消费——「结果只作拍板输入」纪律下不跑。决策 #30 / ADR-0022 增补节 |
| B2 | fast 形态判据①（写型双工人灰带） | **灰带按实测归档、不再主动投入**。实测读数入档：f1 0.63×（无收益区）/ h3 1.12×（灰带）；计价反证已强（双工 turns ≈ 串行 2×，即便速度坐实也不翻案）。既定拍板不变：`--workers` 保留主线实验形态、LIGHT only、不默认化（决策 #31 / ADR-0026）。触发器 = 引擎出现 `--model` 旗标 / 计价模型改按会话或墙钟计费时复评一次 |

### C 线 · 编排纪律四项（2026-10-01 grill「四象限评估与补齐」；对照底稿 = `zcode/omo-lzy-compare-report/report.html` 表 6/7；拍板 #43–#46）——**已全部实施并随 0.4.1 发布**（原列 0.5.0 候选，提前收口；goal orch-discipline，2026-10-02：C1=core/graph.js 单源+waveSplit 关键路径 c22f6ef；C2=contested 原语 b293e0a；C3=status/doctor --json 8228746；C4=loop graph 双图视图 2c736f2；实现规格与红绿证据见该 goal attestation）

| # | 项 | 性质 |
|---|---|---|
| C1 | ~~执行图单源核心+三执法点~~ → 已实施（core/graph.js 单源：validateDeps 迁入+就绪谓词单源删手抄副本+波分派关键路径优先；ADR-0036） | 已关账 |
| C2 | ~~异议原语~~ → 已实施（findings open→contested 边+adjudicate 复判+recheck --contested；决策 #44） | 已关账 |
| C3 | ~~观察面契约~~ → 已实施（status/doctor --json schemaVersion 1 只增不改；决策 #46） | 已关账 |
| C4 | ~~loop graph 双图视图~~ → 已实施（执行图×失效 DAG 证据现行性；决策 #46） | 已关账 |

**C 线不追平项**（触发器站岗，勿再议）：mass-ulw 式产品级并行编排/wire 协议/viewer 生态——触发 = 首个需要推送的第三方观察者出现；调度器 grant 派发（与 claim 职责重叠已否，ADR-0036）；消息层（终局宣言 ADR-0035，推翻 ADR 才可再议）。

### D 线 · 测试隔离卫生（2026-10-23 外部登记：MuseMark 仓会话）

| # | 项 | 性质 |
|---|---|---|
| D1 | 自测夹具写**真实**全局沙盒账本：`fx.*` 测试运行（project=临时目录）的落账/spool 混入 `~/.zcode/cli/lzy-usage/`——2026-10-15 人工清过一批假行（备份 `.bak-pollution-clean-20261015` 在案），2026-10-23 又漏入 pending spool `.spool-pending-fx.a1.r1.json`（error="disk full (fixture)"，重试成功即再污染）。修法=评审/计量自测经隔离 `sandboxUsageDir`（env 注入临时账本目录），spool 写点同走隔离 **已消费：fix-061-batch（2026-10-24）——LZY_SANDBOX_USAGE_DIR 接缝（cost.js sandboxUsageDir）＋六测试文件注入收口＋真实账本清污（2026-10.jsonl 445→444 剔第 368 行、备份 .bak-clean-20261024）＋spool 复活回执封死；红绿 F3/F4 在案** | 已关账 |
| D2 | settleDispatch 交付墙钟 provenance 派生对非字符串入参退化为 `[object Object]`（fix-061-batch 评审 a1.r1 F-1，P3 非阻塞） | **已消费：随 0.6.2 发布（2026-10-28）**——对象／数组保形，字符串／null 兼容，不支持形状拒绝并回滚；回归测试随版，证据见[执行记录](reports/reliability-patch-2026-10-25.md)（已关账） |
| D3 | harvest 收尾日志硬编码 homedir，LZY_SANDBOX_USAGE_DIR 覆盖时误报目的地（fix-061-batch 评审 a1.r2 F-1，P3 非阻塞） | **已消费：随 0.6.2 发布（2026-10-28）**——复用实际目录解析＋Windows 路径分隔符；回归测试随版，证据见[执行记录](reports/reliability-patch-2026-10-25.md)（已关账） |

### E 线 · 文档站面（2026-12-12 页面重绘的技术债清点；底稿 = 本地对比页 `artifacts/pages-redraw/index.html`，gitignored）

| # | 项 | 性质 |
|---|---|---|
| E1 | `docs/reports/` 下 4 张**预制静态 html**（`index.html` + pm / dev / full）不经任何布局、由 builder 整份复制，故留在自己的旧样式里：实测 CSS 规则 **75 条**（record 壳页 163）、`lang=zh-CN`、无主题开关、无 record 带，axe 违规浅色 **39 节点** color-contrast / 深色 **3 节点**——这是 record 换装后站内**唯一残留**的对比度违规面。**处置=不收编**：`docs/reports/review-against-reversed.md:7` 逐字把这四份列为「被复核对象」，`.lazyzcode/verify/` 下 62 份验收回执按路径引用 `lazyzcode-report-pm.html`——换外壳等于改动已归档的证据产物 | 定性已拍板，修法押后（触发 = 报告重生成时用同源 CSS 出稿，而非改历史文件） |
| E2 | `docs/guide/en.md` 与 `zh.md` 两处 **`empty-table-header`**（窄屏 420×900 复测两主题各 1 条 × 2 节点）：表头首列 `<th>` 为空串，是内容侧 markdown 写法，非布局缺陷；record/首页两批页面均无此规则命中 | **已关账（2026-12-12 r6）**——补两列表头文案（`en.md:8` 填 Section / Jump to，`zh.md:7` 填 章节 / 直达），改动 2 文件 × 1 行；复测 12 跑（1280/420 × 明暗 × guide/en、guide/zh、developers/en）全 **v=0**，空表头 **0/7**（guide）与 **0/1**（developers）；前置读数 `empty-table-header:2` 见 `narrow-2026-12-12-r4.txt`，后置 `guide-th-2026-12-12-r6.txt` |
| E3 | **表格单元格内的裸竖线静默吞内容**（GFM 与 kramdown 都在行内代码内部照样按竖线切列，超出表头列数的单元格直接丢弃，构建零报错）——一次性脚本查产物时撞到：本轮 r6 写的 E2 行「已关账」读数为 0，根因即单元格内 `docs/guide/en` 竖线 `zh.md` 这种写法。门已就位：`artifacts/pages-redraw/tools/check-table-pipes.mjs`（gitignored）扫 `docs/` 得 **249 张表 / 11 行列数与自身表头不符**，其中进产物的 **7 行 / 6 文件**：`debts.md:50`、`debts.md:51`（D2/D3 各多写一列，「已关账」不显示，处置文案被挤进「性质」列）；`developers/en.md:226`、`developers/zh.md:216`（正则行第二列「出现位置」说明整列消失，实测渲染只剩两个正则片段）；`research-crossplatform.md:108`、`research-lazycodex-to-zcode.md:86`（列被劈开、末列内容截断）；`spikes/v030-m3-report.md:24`（同型）。另 **4 行**位于 `_config.yml` 已排除的 `docs/reviews/`，不产物 | **已关账（2026-12-12 r10，按拍板扩到既存行）**——产物面 **7 行 / 6 文件**全部改成无竖线写法：`developers/en.md` 与 `zh.md` 的触发表从三行表格改为等文列表（正则原文逐字保留，表格消失即无从切列）；`research-crossplatform.md:108` 改写为「`tools/` 下的 ripgrep、bfs、ugrep」；`research-lazycodex-to-zcode.md:86` 把两个工具名拆成各自 code span；`spikes/v030-m3-report.md:24` 的 kind 取值改中文「取 … 或 …」；`debts.md:50`、`:51`（D2/D3）把多写的第四格并进处置格。**为什么不用反斜杠转义**：本机没有 kramdown 且不装 Ruby 工具链，转义在本地 marked 面可用、在 Pages 端会不会多显示一个反斜杠**未验**——所以选了两种渲染器都不依赖转义语义的改法。门已进 `npm run check` 第 4 条腿（`scripts/docs-preview/check-table-pipes.mjs`，零依赖、只 gate 产物面：实测 `tables 187 / mismatched 0 / off-site 4`），off-site 那 4 行（`docs/reviews/`，站点不建）只点名不 gate。〔**撤回本行上一版口径**：「本轮只修自己新写的 E2 两行、他行一律不动」与「该 check 尚未接进 `npm run check`」两句均已被 r10 拍板作废〕 |
| E4 | **本轮新增的三条门全部只在本地链，CI 侧对这三类是敞开的**：`ci.yml` 的 docs 面只有两张 job——`docs-links`（`ci.yml:54` → `node scripts/check-docs-links.mjs`，同一注册在 `lzy.project.json:19` 的 check 清单）与 `docs-build`（`ci.yml:136-155`，真 Jekyll 建站 + `scripts/ci/run-checks.mjs`）。前者按自身文件头说明**跳过外部 http(s) 与 mailto URL**，所以 blob 绊线所核的那 114 条在 CI 里一条都不核；表格竖线与零外链两类 CI 完全不知情；`scripts/docs-preview` 的 `npm run check` 三条腿在 CI 没有任何调用点（全 7 张 job 逐条核过） | 待拍：接进 CI 有两条路（扩 `scripts/check-docs-links.mjs`，或给 `scripts/docs-preview` 单加一张 job），代价与取舍见对比页 knob 20；〔自我纠错：我在对比页曾把绊线说成"会被 CI 跑的"工具，那句已于 r9 点名撤回〕 |

---

## §2 休眠账（10 件，带触发器站岗，未触发不动）

| # | 项 | 触发器 | 源指针 |
|---|---|---|---|
| S1 | 债 K：engine `--json` usage 摘要作第二计量源的对账 | 真实低延迟计量需求出现（M4 交付面以 CI 轮询为主面，未需亚段计量） | v030-m3-report:86；v030-m5-closeout-report §7 |
| S2 | 债 M4-1：CI flake 根因（push-to-main 腿三次偶发零就绪） | 复发（readiness 原因明细已随 5dfcc83 落地，自诊断面在案；观察窗零复现） | v030-m4-delivery-report:92 |
| S3 | 债 M4-2：d5 账本纠错路径产品化 | 第二例发生或用户点名（correction attempt 留痕路径已足） | v030-m4-delivery-report:92 |
| S4 | §⑫-五：npm provenance（publish 包来源证明，sigstore trusted publishing）迁移（2FA 人闸 vs 自动证明） | npm 生态签名成为分发事实标准，或下游渠道对 provenance 提出要求 | artifacts/gap-roadmap §⑫-五 |
| S5 | §⑫-八：evidence-scope 应用面指纹第二轴（绿证据可选绑声明子域，默认关） | 原节升格条件触发 | artifacts/gap-roadmap §⑫-八 |
| S6 | §⑯：水位警戒线按订阅档位智能调 | 引擎某代本地暴露订阅档位/配额（升「池位百分比」口径） | artifacts/gap-roadmap §⑯ |
| S7 | 非 git 降级形态④（全 `--surface` 外部面 + LIGHT-only + 无 attestation） | 先拍板前置问题「非 git 宿主的 finish 是否该存在」（与 LOOP_COMPLETE 机器证明语义冲突）；现行 = 入口硬拒（`core/loop.js:387-393`，ADR-0019） | artifacts/gap-roadmap §⑫-二 修法候选④ |
| S8 | §⑩ 机制面④：status 同目录并行工作树提示（受匿名立场约束只能到工作树级） | 文本面缓解（①②③ 已落）之后仍频发误判 | artifacts/gap-roadmap §⑩ 收口记录 |
| S9 | 内容侧逃逸相对链接已改为 GitHub blob **绝对 URL**（本仓 `…/blob/main/<仓库路径>`）：改写工具报 **92 条 / 10 个 md**（本次新铸）；按 blob URL 全量口径实测 **114 次出现 / 84 个 (ref,path) 组合 / 107 条钉 main**（含此前就存在的 blob 引用）。站点内不再产生 404，但阅读这些链接**需要网络**，且钉在 `main` 而非 tag——被引文件后续改名/移动会让老报告里的指针漂走（`plan-v061-reliability-patch.md` 35 条、`plan-lzy-sqlite-state.md` 12 条为大户）。**漂移面已有绊线**：`scripts/docs-preview/check-blob-links.mjs` 离线核每个 blob URL 的仓库路径是否存在（当前 `missing: 0 / skipped: 0`），接进 `npm run check` | 需要离线可读面。**钉 tag 的实测代价**（`tools/tag-anchor-cost.mjs`，与绊线同口径提取、`git cat-file` 逐条核）：钉 `v0.6.2` 断 **13/107**（全是 `docs/evidence/**` 的验收回执，产生于该 tag 之后）、`v0.6.0` 断 **27**、`v0.5.0` 断 **35**、`v0.3.0` 断 **62**——越新的记录被引用的证据文件越多，钉越旧代价越大。〔**自我纠错 2026-12-12**：本行曾记「`v0.6.2` 断 1 条、`v0.6.0` 断 15 条、`v0.5.0` 断 23 条」，那组数出自一次性脚本、以现口径复算不可复现（任何分母变体都给不出 1/15/23），作废；上表为可复现读数〕 | 2026-12-12 修账；工具 `artifacts/pages-redraw/tools/fix-escaping-links.mjs`（默认 dry-run，跳过 scheme/锚点/死目标）、`tools/tag-anchor-cost.mjs` |
| S10 | `scripts/docs-preview/build.mjs` 是 **Jekyll 仿真器不是实现**：`defaults:` 解析只覆盖本仓用到的子集（`scope.path` 前缀 + 标量值；不支持 `type:` 作用域、嵌套值、`collections`），`kramdown`/`rouge` 用 `marked` 代替。真 Jekyll 门在 CI（`ci.yml:136-155`，ruby 3.3.4 + github-pages 233），本机系统 ruby 2.6.10 跑不了 | 本地 builder 与线上产物出现可观测差异（如新增Liquid 构造、`defaults` 写法超出子集） | 2026-12-12 对账（builder 改为真读 `exclude:` / `defaults:` 后口径一致：built 116 / html 120） |

---

## §3 已关账档案（防再议，只增不删）

### 2026-12-12 文档站对账关账（页面重绘顺手修的六件，均已复测）

| 项 | 关账读数 |
|---|---|
| 本地 builder 不读 `_config.yml` 的 `exclude:` → 建 139 张而生产只建 116 张，绝对数与生产不同口径 | `build.mjs` 现解析 `exclude:`；重建 **built 116 pages / 120 html**（116 布局产物 + 4 静态报告 html）= 生产口径。副作用（诚实记账）：此前多建的 23 张把 6 条「指向被排除目录」的真断链遮住了，收窄后才暴露，已并入下条一起修 |
| `rewriteMdLinks` 把绝对 URL 当相对链接拼 baseurl，产 12 条 `/lazyzcode/…/https:/github.com/…` 畸形 href（源 md 里单斜杠 `https:/` 计数为 0，纯本地缺陷） | 加 scheme 负向前瞻；重建产物中该 12 条**归零**，`dist-inventory` 的字面 Liquid 泄漏 **0 张** |
| 本地标题口径与线上不同（线上 `jekyll-titles-from-headings` 用首个 H1，本地塞文件名） | builder 补 `firstHeading()`（跳过围栏、剥锚点后缀/链接/强调）；`<title>` **无重复**、116 张全部取 H1 |
| 内容侧 92 条逃逸相对链接（77 条指 `docs/` 外仓库路径 + 9 条指仓库根文件 + 6 条指被排除目录）——线上同样是 404，是既存内容债而非重绘回归 | 改写 10 个 md 为 blob 绝对 URL；归一化逐字节比对证明**只有链接 target 变、正文未动**；抽 10 条生成的 blob URL 实测全 **200**；`scripts/docs-preview` 的 `npm run check` 首次 **exit 0**（`pages 120 / local links 1152 / broken 0`、`en 22/22`、`zh 22/22`）——此前长期红在 98。该 check 现为三条腿：`check-links` + `check-anchors` + 新增 `check-blob-links`（见 §2 S9） |
| E2 内容侧 `empty-table-header`：`docs/guide/en.md` 与 `zh.md` 目录表首列 `<th>` 为空串，明暗两主题各命中 2 节点（`narrow-2026-12-12-r4.txt`）——record 壳页与首页无此命中，纯 markdown 写法 | 补表头文案（`en.md:8`、`zh.md:7` 各 1 行）；重建后 12 跑（1280/420 × 明暗 × guide/en、guide/zh、developers/en）全 **v=0**，空表头 **0/7**（guide）/ **0/1**（developers），证据 `guide-th-2026-12-12-r6.txt` |
| 表格单元格内裸竖线静默吞内容（§1 E3）：产物面 **7 行 / 6 文件**的整列内容在页面上不存在，构建零报错——我自己 r6 写的那两行也算在内 | 全部改成无竖线写法（触发表改为等文列表、其余拆 code span 或改中文连接），新增 `scripts/docs-preview/check-table-pipes.mjs` 并接成 `npm run check` 第 4 条腿（按 `_config.yml` 的 `exclude:` 只 gate 产物面）；复测 12 跑（6 页 × 浅/深）全 **v=0**、内容探针 **12/12** 命中、行列数与自身表头全等；不用反斜杠转义的理由是本机无 kramdown、Pages 端表现未验；证据 `piperows-2026-12-12-r10.txt` |

### 2026-10-01 关账三件（grill Q2「三清八留」）

| 项 | 关账理据 |
|---|---|
| §⑫-七 计费面叙事弹药 | 弹药已由 0.4.0 M5 评估实据覆盖（同量交付积分 98.43 vs 170.83，`docs/reviews/v040-policy-evaluation.md` §5 在档）；且质量宣称受决策 #42 约束押后 0.5.0，义务载体已实质并入 §1 A 线 |
| §⑩ 候补① 8s 闸门墙钟预算误拒 | 本义「复现 `闸门墙钟预算 8000ms 耗尽` 再立账」；0.2.2 棒1 已仪器化（决策 #29）+ 0.0.9→0.4.0 四版本实弹零复现——按自身升格条款永不触发即不立账 |
| §⑩ 候补② CI 场景未 gitignore 构建产物拦 finish | 推断项（原文自注「未实测」）；CI 从不跑 finish，场景不存在；dirty 闸门 UX 已另有改善（报文列前 3 路径 + .gitignore 分句 + 多会话归因半句） |

### 历史核清件（2026-10-01 全仓考古结论，一行一件）

- §⑫-① 拉回空集语义 → 资格制 + standdown 豁免已落（决策 #17 修正案四；`plugin/hooks/stop.js` 资格制分支；ADR-0004/0009 修订）
- §⑫-② 非 git 宿主 → 入口前置硬拒已落（`core/loop.js:387-393`；ADR-0019）
- §⑫-③ attestation 外部锚定 → `Lzy-Attestation` 尾注 + doctor 巡逻已落（`core/doctor.js:1184` 起；SKILL 收尾仪式；ADR-0005 尾注族）
- §⑫-④ 安全信任面文档节 → README「Security & trust surface」+ guide 双语同节已落
- §⑫-⑥ install/sync 前置 Node 探测 → `assertNodeFloor` 已落（`cli/lzy.js:193/214`）
- 债 3 版本错配不可见 → 0.0.9 棒2 收口（doctor payload-ver 对照行）
- §⑩ 缺口 A/B/C（同目录多会话文本/worktree 树外/worktree-as-subject）→ goal multisession-discipline 收口（2026-09-16）
- §⑩-4 锁竞争窗口 → 0.2.2 棒1 仪器化升为可观测（决策 #29；fast-exp 判据③ PASS）
- 债 F（scope 逐写执法升格）→ 不升格，设计终局（v030-m5-closeout-report §7；威胁边界=不防同权限恶意代理）
- 债 G（win32 执行语义核验）→ 0.4.0 M5 前收口（CI 四腿真值 + 双语支持边界；ADR-0011 边界维持）
- 债 I（HEAVY 入队）+ 债 M4-3（queue B/C 编排）+ 债 M4-4（C 面多页爬核）+ 债 L → 0.3.1 棒1 消费（决策 #37 / ADR-0030）
- 债 O（积分 gauge 账号级水位误伤）→ 0.3.1 棒2 消费（决策 #38 / ADR-0027 修正节）
- 债 M（openchamber XDG）/ 债 N（opencode 版本钉线/dist 重 build 纪律）→ 0.3.1 棒1 配方文档化顺带
- C 线评估线（0.4.0 主轴候选预注册）→ 已消费：0.4.0 M5 run-pairs 配对评估收官（决策 #42）
- 0.4.0 内部输入链 M0→M5 全闭合：M2 自审 F-1..F-8 全进 M3；M3 缺陷批 F-3/F-4/F-6/F-7 进 M4（N6）；M4 九条输入在 M5 §6 对表逐条处置（7 落地 / 2 如实不适用）
- findings-ledger.jsonl 80 行（v023/v024 批）全部 fixed（行数钉 80 = 完整性绊线，回填新批次须显式扩钉）
- 宿主升级/sync → 已做（全局 lzy 0.4.0，载荷同版本）

---

## §4 维护者动作项（非代码，用户侧）

- GSC（Google Search Console）验证点击 + sitemap 提交——SEO 悬置，须用户在 GSC 界面操作。
- FAQ JSON-LD 与 guide 正文手工镜像：改 FAQ 须同步 `_includes`（流程性纪律，改动时生效）。
