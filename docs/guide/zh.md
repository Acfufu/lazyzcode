# LazyZCode 文档

[English](en.md) · **简体中文**

ZCode 纪律层的完整指南：计划 → 执行 → 拿证据 → 不做完不停。

| 章节 | 直达 |
| --- | --- |
| **安装** | [安装](#安装) · [推荐环境](#推荐环境) |
| **上手** | [概览](#概览) · [第一个目标循环](#第一个目标循环) · [常见问题](#常见问题) |
| **触发与协议** | [触发词](#触发词) · [zw 协议](#zw-协议) · [目标循环命令](#目标循环命令) |
| **概念** | [计划门](#计划门) · [证据纪律](#证据纪律) · [续跑预算](#续跑预算) · [纪律角色](#纪律角色) · [钩子与生命周期](#钩子与生命周期) · [限流纪律](#限流纪律) |
| **参考** | [CLI 参考](#cli-参考) · [诊断](#诊断) · [状态与配置](#状态与配置) · [兼容性与限制](#兼容性与限制) |

---

## 安装

一个包装好 LazyZCode 的两半：`lazyzcode:zw` 插件（技能/钩子/角色）和 `lzy`
CLI（目标循环状态机）。

### 前置条件

- **macOS / Windows / Linux** —— LazyZCode 对三平台都做引擎布局探测（macOS
  应用包、Linux deb `/opt/ZCode`、Windows 每用户 `%LOCALAPPDATA%\Programs\ZCode`），
  绝不盲猜。
- **ZCode 桌面端**，已安装并登录。LazyZCode 跑在 ZCode *里面*，没有单独的登录。
- **Node.js ≥ 24** —— sqlite 存储地板（ADR-0039；**0.6.0 起随 `engines >=24` 强制生效**——
  npm 装包即被拒，不再是建议值）。nvm 或 Homebrew 装的都行：当引擎的钩子
  环境里没有 `node` 时，插件自带的启动器会扫这两个位置（Windows 经
  nvm-windows/Program Files 解析；见 [钩子与生命周期](#钩子与生命周期)）。
  Windows 平台验证边界（0.6.0，Windows 11 aarch64 实测）：迁移/队列/钩子/doctor
  全链可用，`state.sqlite` 的 WAL 在本地 NTFS 卷上打开期在写、关闭后收敛，
  `integrity_check=ok`；共享文件夹形态未入验证面。
- **git** —— 证据绑定用 `git rev-parse HEAD^{tree}`，干活的项目必须是 git 仓库。

### 安装

```bash
npm i -g lazyzcode
lzy install
```

`lzy install` 做三件事：插件载荷落位引擎插件缓存、写入 LazyZCode 自己的注册表
条目、经引擎官方 `plugins enable` 启用插件。它**永不改写你的 `config.json`**
——启用只走引擎自己的 CLI（[ADR-0001](../adr/0001-installer-enable-via-engine-cli.md)）。

### 验证装好了

```bash
lzy status   # 快速体检；退出码 0 = 无 fail 级检查
lzy doctor   # 深度本地诊断（零遥测）
```

两个命令都支持 `--json`：机器可读契约输出（`schemaVersion` 起 1——版本纪律**只增不改**：
新字段可选、缺席不置 null，消费者必须忽略未知字段；形状由契约测试钉死），供脚本与外部
观察面消费，不必刮文本。

新开一个 ZCode 会话，在提示词开头输入 `zw`——编排引导应当到达，模型首行应显示
`**ZW** engaged — LIGHT tier`（或 HEAVY）。

### 卸载

```bash
lzy uninstall
```

删除已部署缓存与注册表条目，优先走引擎官方 `plugins uninstall` 路径。

## 推荐环境

| 项 | 建议 | 说明 |
| --- | --- | --- |
| 操作系统 | **macOS / Windows / Linux** | 三平台引擎布局探测全覆盖（ADR-0011）。 |
| ZCode | 桌面端，已登录 | 钩子与插件都经桌面端引擎装载。 |
| Node.js | ≥ 24，nvm 或 Homebrew | `lzy doctor` 的 `hook-node` 检查会告诉你钩子实际走哪条解析路径。 |
| 项目 | git 仓库 | 证据绑定要求存在提交；F 项证据在提交**之后**取证。 |
| 启动方式 | 均可 | 终端启动或 Dock 直启都行；Dock 场景由 `run-hook` 启动器兜底。 |

## 概览

LazyZCode 装四样东西：

1. **一个插件**（`lazyzcode:zw`），技能文本承载完整编排协议——triage、tier
   选择、计划、执行、证据规则。
2. **六个钩子**，接在引擎生命周期上：SessionStart（重注入循环状态）、
   UserPromptSubmit（触发词）、PreToolUse（命令层 H3R 门——休眠原型）、
   PostToolUse（注释轻提示）、PostToolUseFailure（同工具失败绊线）、Stop
   （有界续跑）。
3. **三只只读代理**：`lazyzcode:explorer`、`lazyzcode:plan-reviewer`、
   `lazyzcode:qa-executor`。
4. **一个 CLI**（`lzy`），把目标循环实现为可跨会话存续的状态机：注册 → 计划门
   → 执行 → 证据 → 终验门。

心智模型：计划里的勾是*主张*，真实表面证据才是*事实*。LazyZCode 的职责是让代理
把主张兑换成事实——并在它试图提前停手时把它拉回来。

## 第一个目标循环

在项目目录新开一个 ZCode 会话，输入：

```
zw 实现一个带测试的 CSV 导出接口
```

接下来会发生什么：

1. UserPromptSubmit 钩子命中句首的 `zw`，注入编排引导。
2. 模型宣告 `**ZW** engaged — <tier> tier`，并对任务做 triage（见
   [zw 协议](#zw-协议)）。
3. 用 CLI 注册目标（`lzy loop register …`），把计划文件写进
   `.lazyzcode/plans/`。
4. 计划过计划门采纳——HEAVY 计划必须先过 `lazyzcode:plan-reviewer`。
5. 模型逐步执行，每完成一步调 `lzy step done <ID>`。F 项必须带绑定当前
   tree hash 的 `--evidence`。
6. `lzy loop finish` 跑终验门：全部步骤 done、全部证据新鲜。此时目标才算完成。

循环开着时模型想停手，Stop 钩子会拉回——每会话至多 2 次。中断后（包括被限流
判死）恢复，发一句 `zw 继续` 即可；`.lazyzcode/` 里的循环状态原封不动。

循环完成后腾位，跑 `lzy loop reset`。

## 常见问题

**LazyZCode 的状态放哪？**
项目内的 `.lazyzcode/`（循环状态、计划、归档证据）。有意与 ZCode 自己的
`.zcode/` 划清边界。不想提交就加进 `.gitignore`。

**会偷偷上报数据吗？**
不会。零遥测。`lzy doctor` 报告的一切都从你本地的文件与引擎日志算出来。

**会写我的 `config.json` 吗？**
永不。启用走引擎官方 `plugins enable`；安装器只部署文件、写 LazyZCode 自己的
注册表。

**我的 `zw` 为什么没触发？**
匹配是分层的：裸 `zw` 只在提示词句首触发。句中 `zw` 被忽略（这是特性——
「检查一下 zw 的钩子」是提问不是发起）。任意位置用显式全名 `lazyzcode:zw`，
或 `ulw`/`ultrawork`（词边界）。

**`lzy loop finish` 为什么拒了我的证据？**
证据绑定取证当时所在提交的 tree hash。取证后又改了代码，证据按构造即过期——
先提交，再 `lzy step done <ID> --evidence …` 重新取证。

**撞上 `[1302] 速率限制`，是 LazyZCode 坏了吗？**
不是——那是 GLM 套餐的账号级并发限流。`lzy doctor` 的 `rate-limit` 行给出实测
压力与建议会话预算。见[限流纪律](#限流纪律)。

**钩子全无反应。**
多半是引擎启动时 PATH 里没有 `node`（从 Dock 直启 ZCode.app 的常见场景）。
自带的 `run-hook` 启动器会自动兜底——POSIX 走 nvm/Homebrew，Windows 走
nvm-windows/Program Files；`lzy doctor` 的
`hook-node` 行告诉你它解析到了什么。详见
[docs/diagnostics/2026-09-07-hook-spawn-env.md](../diagnostics/2026-09-07-hook-spawn-env.md)。

**能同时跑两个目标循环吗？**
每个项目目录一个循环。已完成的循环会占位，直到 `lzy loop reset` 清掉。

**能只用 CLI 不装插件（或反过来）吗？**
可以。CLI 到哪都能用；插件需要引擎。两者齐用效果最好——钩子和技能文本驱动
纪律，CLI 落实纪律。

## 触发词

| 触发词 | 触发位置 | 示例 |
| --- | --- | --- |
| `zw` | **仅句首**（允许前导空白） | `zw 修一下那个抖动的测试` |
| `lazyzcode:zw` | 任意位置；全角冒号 `：` 亦可 | `讲讲 lazyzcode:zw 是干嘛的`* |
| `ulw` / `ultrawork` | 任意位置，词边界 | `ultrawork 把这个重构做掉` |
| `/zw` 或 Skill 工具 | 显式调用 | — |

\* 这个示例**不会**进入循环——它是*提及*。注入是条件的：发起则进入协议，仅提及
则忽略并直接回答问题（「Mention ≠ invocation」）。`zwift`、`azw`、句中
`zw` 永不触发。

## zw 协议

注入的技能文本（`plugin/skills/zw/SKILL.md`）定义模型遵守的契约：

1. **开场**精确输出 `**ZW** engaged — <LIGHT|HEAVY> tier`。
2. **Triage 定级。** LIGHT 用于小而收敛、低风险的活（1–2 项计划、单 F 项）。
   HEAVY 用于多文件特性、架构、任何有风险或含糊的任务——先侦察再逐步计划。
   LIGHT → HEAVY 随时可升，且要落盘：注册带 `--tier heavy` 或采纳前
   `lzy loop tier heavy`（HEAVY 评审门由机器按落盘 tier 执法）。**永不降级。**
3. 用 CLI **注册**目标。
4. 用 N/F 清单**写计划**（见[计划门](#计划门)）。
5. 逐步**执行**，落提交、调 `lzy step done <ID>` 带注记——F 项带证据。
6. 在真实表面**取证**（见[证据纪律](#证据纪律)）。
7. 过 CLI 终验门**收口**（见[目标循环命令](#目标循环命令)）。

协议还带行为红线（不伪造证据、不无声弃坑）和下面的限流规则。

0.1.0 起协议文本还标注**执法层级**——L0 协议约定、L1 CLI 机器门、L2 可信宿主
事件、L3 外部效应——读的人永远知道一条规则是靠承诺维持还是靠机器执法；并在
tier 之外立了第二根轴：**risk_class**（LOW / MED / HIGH / RESTRICTED，只升不
降），HIGH+ 禁入无人值守车道、RESTRICTED 直接硬断。审批绑不可变哈希
（INV-05）：计划采用在 L1 绑 planHash；对话里的人点头是 L0，exact-hash 人权门
落地前不因模型跑一条 CLI 而升格。

0.1.1 起拉回是**认领资格制**：只有认领了目标的会话（发 invocational 触发如
「zw 继续」写 claimedAt）才会被 Stop 拉回；认领集为空=无人可拉，旁路会话
结构性免拉。会话可显式退出——发「zw standdown」写 standdown 旗标，Stop 对
该会话只读放行，直到参与触发清旗标或目标 reset。宿主工作区必须是 **git 仓**：
`lzy loop register` 对非 git 宿主直接硬拒并给 `git init` 指路——证据绑定 git
树，非 git 宿主的 finish 不可达（ADR-0019）。

## 需求契约（0.3.0）

默认情况下，目标循环批准的是**执行计划**：UPS 人权门把你的「批准 <短码>」绑定到
planHash，执行中改计划会重新触发批准。从 0.3.0 起，目标可以改为绑定**需求契约**——
一份不可变的 markdown 文件：写清验收项（稳定 id）、允许写入的范围（`scope:`）、
交付终点，以及信任的项目配方版本：

```
lzy loop register <slug> --title "…" --contract .lazyzcode/contracts/<task>.md
```

你只需批准**契约**一次（「批准 <contractHash 短码>」）；此后代理在边界内自主改计划、
不再反复索批——删验收项、越出 `scope:`、或 `lzy.project.json` 变更都会被机器拒绝，
直到你批准新契约。你可以用「撤回 <contractHash 短码>」撤回授权：下一个受闸动作会被
拒绝，已完成的工作如实保留。用 `lzy contract show` / `lzy contract auth` 查看
（只读——批准与撤回只来自真实用户消息）。未绑定契约的目标保持经典计划批准门。

## 受控执行与回执（0.3.0 M2）

`lzy.project.json` 里的 check 配方可以真正跑起来：`lzy verify run <checkId>` 经受控
执行器（argv 数组、无 shell、超时击杀、环境变量白名单）执行配方并落一份**校验和回执**
到 `.lazyzcode/verify/`（reset 不清；篡改即 fail-closed）。原始输出存 `raw/`，与人工
摘要分离。配方声明 `inputPaths`（文件或目录）并通过 `lzy verify qualify` 的对抗资格
（逐声明输入注入变更、须检测到且原样恢复）后，`lzy verify reuse --of <runId>` 才允许
复用旧回执——四问（清单非空/资格在案/输入快照一致/清单与环境未变）任一不过即具名保守
回退；复用只追加适用性判定，永不改写旧回执。`lzy verify ci` 只读查询 GitHub check-runs
并绑定提交身份：记录 sha≠现行 HEAD 如实标注「非现行」，gh 缺席/离线给 blocked 原文，
绝不静默放行。

## 有界队列与累计预算（0.3.0 M3）

多项已授权工作可以跨中断连续完成。`lzy queue add` 把一项已批契约的工作登记进队列
（`proposed`→批准生效后 `authorized`→依赖/项目/预算/租约/计划全就绪 `ready`），
`lzy queue dispatch` 逐项串行派发：锁内写派发事务（占用登记）→注册或续跑 goal→drive
→finish→按段结算→队列确认→腾槽→下一项。崩溃/中断后重启 dispatch，恢复判定表先核对
后动作：未决事务×现行 goal 逐一判定（同 goal 续跑不重复注册；已 done 补结算；goal 缺失
转 failed 带人工指路），绝不重复派发、绝不 reset 另一目标。累计预算（`lzy queue budget`）
绑定契约哈希、独立于可 reset 的当前 goal：换任务、重启、重试都不刷新；相同回执按
dedupKey 不重复扣账。积分执法采近似限制语义：逐段按 sessionId 查宿主用量，计量缺席/
未计价模型/未决占用一律不算零——停止受积分限额约束的自动派发并显式记录，人工核对后
`--resume-points` 恢复；SIGKILL 在途消耗以 killed-inflight 条目申报，绝不抹成零。

## 有限交付 B/C（0.3.0 M4）

交付到项目主干（终点 B）或已验证的线上环境（终点 C）需要在需求契约之外的单独授权：
`lzy delivery request B|C --contract <文件>` 绑定按终点划分的交付契约并索取其哈希的
UPS 批准。合并动作（`lzy delivery act B`）受机器门约束：B∧C 双授权（合并会触发部署的
分支须两项都有效）、PR head/base 漂移复核、PR headSha 的必需 CI 全绿——然后绑定 PR
HEAD 合并、读回实际 merge SHA、轮询该 SHA 的 CI。Pages 核验（`lzy delivery act C`）
等待构建 commit 对齐 merge SHA，并按预期标记核对线上 HTTPS 内容。每个动作之前都有意图
记录（目标身份与计划 argv）落 `.lazyzcode/delivery/`；超时或断连后用
`lzy delivery readback B|C` 分类收束——done 恒终，已成功动作绝不重复执行。

### 队列 × 交付编排（0.3.1）

条目可以直奔交付终点：`lzy queue add … --endpoint B --delivery-b <B契约>`（终点 C 须
`--delivery-b` ∧ `--delivery-c`；A 不接受交付契约）。派发时队列在 goal 正常运行收口后自动
执行交付链：绑定契约 → act/readback B（→C）→ **读回 done 才记条目 completed**（completedEndpoint
记录到达终点）。交付批准的短码在**入队时**即可拿到：`queue add` 回显每面契约短码，
「批准 <短码>」由同一 UPS 批准通道记录（入队前 goal 尚不存在——批准挂条目而不是 pending 的
goal）；未批准齐备的条目永不 ready。无人值守语义下动作参数来自契约声明（B 面
`repo/base/branch/pr-title/pr-body`；C 面 `repo/expect-marker/content-url` 与多页 `page:` 逐页
200∧标记判据）——契约缺项在入队即拒（不会跑到派发才炸）。HEAVY 条目凭**入队前**计划评审
PASS 与计划哈希入队（派发前比对：计划改动=评审作废）；risk 高的工作不入口（HIGH+ 不入
无人值守车道）。

交付未竟（PR 未合并/构建未对齐）：条目落 `failed` 并把恢复路线写进 blockedReason——
`lzy delivery readback/act` 修复后用 `lzy queue reconcile` **追认**翻 completed，不必重跑目标。
交付链进程死亡（超上界或持有进程已死）由 reconcile 按意图账本收束，绝不卡死；基建异常
（锁冲突/意图账本损坏）落「基建中止」终局并指路——与「交付未竟」两种指向可辨。

### 跨项目验证配方（试点沉淀）

驱动其他项目做端到端验收时的三条现场纪律（0.3.0 三仓试点沉淀）：①**服务端配置面不吃 XDG**
的项目（如 openchamber：`os.homedir()/.config/...` 硬编码）——隔离验收必须**同时覆写 HOME**
（双 XDG + HOME 三层隔离），否则会写进用户真实配置；②**版本线钉死**（如 opencode v2 与夹具
所需 1.18.x 断代）——环境配方写明隔离安装版本，不依赖系统当前版本；③**源码态浏览器取证前
必须重跑构建**（`build:web` 等）——陈旧 dist 会产出假性红/绿。

## 迁移（0.3.0 M5）

旧项目目录升到 0.3.0 后，旧循环残档显式迁移：`lzy migrate preview <根路径>` 只读预览
（契约草案 authorization=NONE，活跃 goal 在场拒）；`lzy migrate apply <根路径>` 走
备份→暂存→校验→原子切换四阶段，落 `.lazyzcode/state.json` 版本入口（最后写=提交点），
在途目标转 drafts/ 契约草案（授权 NONE——转正须人工立契+全新 UPS 批准，旧批准零升级），
已完成目标与旧证据原样字节保留；按任务身份幂等、journal 相位记账崩溃可续跑；
`lzy migrate status` 只读读面。活跃 lease/进程在场拒写；goal.json 损坏或未知版本写前
停止；update/sync 永不自动迁移（ADR-0029）。

0.4.0 起状态版本钉 `0.4.0`，旧版状态保持可读；`apply` 全程相位记账——backup/stage/switch
任一相位被杀后重跑同一命令即幂等恢复（备份与 act 副作用永不重放）。

## 策略评估（0.4.0 M5）

0.4.0 随附配对评估机器（`scripts/evaluation/run-pairs.mjs`）：在真实仓库的密封任务上把
候选与已发布基线对测——基线/候选两臂、每任务 3 trial、预注册中断+恢复腿、独立密封
oracle 判定交付仓。0.4.0 批次报告（含如实质量门读数：不满足——尚无质量收益证据，及其
威胁边界）见
[`docs/reviews/v040-policy-evaluation.md`](https://github.com/Acfufu/lazyzcode/blob/main/docs/reviews/v040-policy-evaluation.md)。
评估只供采纳决策参考，永不接入任何自动门。

## 写能过审的范围声明（0.4.0）

`lzy review qualify` 按十轴对抗验证评审范围声明；以下模式让声明可授予而非被拒：

- 按**角色**声明工件，别只给路径——省略的依赖工件必须真与该职责无关，否则标
  `canary-keep`。
- 覆盖**修复可能新建的文件**（`unknown-new` 轴）：声明模式（目录或后缀），别只钉
  一个精确文件名。
- 基线评审后文件改名或删除要写明（`rename-delete`）；沉默=未声明变更，复用腿会拦。
- 锁文件与生成的检查脚本总会被分类——职责可能触碰就显式声明（`lockfile` /
  `check-script` 轴）。
- 环境敏感面（运行时读的配置、依赖 TZ/locale 的输出）要进声明：复用腿会重核环境
  指纹，归因不了的漂移即拒（`env` 轴）。
- 拿不准就从窄声明，让 `lzy review reuse` 打印逐因回退——被拒路径会点名缺什么。

<a id="独立评审的-os-沙盒开发中未发布"></a>

## 独立评审的 OS 沙盒（0.6.0 起已发布）

此能力已随 0.6.0 发布，0.6.1 延续；保证范围由下述平台与认证分级决定。Seatbelt 探针通过
且允许的个人 API key 可用时，`lzy review run` 和 `recheck` 使用 os-sandbox tier，
由 macOS Seatbelt 包住评审引擎及其后代：候选快照、事实输入只读，
隔离 HOME 和 tmp 可写。路径元数据查询仍允许，不隐藏文件存在性；环境白名单不继承宿主 secret、NODE_OPTIONS、DYLD 或代理。
PERSONAL 配置仍须显式 provider 允许表，BUILTIN 模板也复制到隔离面。分级保证
（ADR-0038 修订节+二改）：Seatbelt 探针过且个人 key 腿在场=os-sandbox tier（上述契约全文）；
缺一（含 OAuth-only 机器、Linux/Windows、空交集配置）自动降级 app-layer 运行时——隔离
HOME+facts-only 不变，认证走 envAuth 或 OAuth 凭据透传（暴露中性：无 OS 边界时会话本可
直读宿主文件），运行档 isolation {level,backend,auth} 如实记档、doctor 预诊断。
provider 配置不可读或不可识别时仍拒绝启动。

在 os-sandbox tier 中，网络仅能经父进程代理访问已允许 provider 的 API endpoint，取 PERSONAL 的
`api.baseUrl` 或 BUILTIN 模板默认值。普通 HTTP 精确核 origin；HTTPS 仅准入配置的
hostname:port CONNECT，不核隧道内 TLS SNI、HTTP Host 或路径。启动时固定 DNS
解析地址，本 run 不随请求重新解析；显式准入的本地/内网 API 仍可达。endpoint
不可解析或代理不可用即拒绝启动。
其他 drive/queue 默认行为不变。

正常结束、超时与可捕获中断尝试回收受管进程组及凭据副本/tmp；另起进程组的后代在
沙盒 tier 下仍受 OS 限制，但可能存活，普通宿主 shell 子进程也可能使用这种进程组。
SIGKILL 后运行 `lzy doctor` 查残留，再用
`lzy review cleanup <runId>` 清理已无活 owner 的登记配置副本和 tmp，转录与用量库保留。
此命令不证明全部后代已停止。
已准入 API 的凭据仍对评审可读，API 本身允许传输数据；这不是容器/VM，也不保证
阻止一切外泄、评审正确或预算硬帽。详见 [ADR-0038](../adr/0038-review-os-sandbox.md)。

## 目标循环命令

```
lzy loop register <slug> --title "…" [--tier heavy]   # 进入 planning；tier 默认 light
lzy loop plan <文件> [--review "…"] [--force]
lzy loop start                          # 记录基线 tree hash + 实测并发纪律行
lzy loop subject add <路径>             # 声明兄弟仓根（仅 executing；校验 git 仓/无包含关系）
lzy loop subject remove <路径>          # 移除 subject（missing 死锁出口；证据过期语义照走）
lzy loop subject list                   # 列 subject 集（空=单树 host）
lzy loop tier heavy                     # tier 升级，只升不降（机器门=采纳时点）
lzy loop claim [<id>] [--release]        # 步级认领（匿名、48h 互斥）；无参列可认领集
lzy step done <ID> [--note "…"] [--evidence "…"] [--evidence-file <文件>]…
lzy loop status                         # 进度、下一步、证据新鲜度、tier/subjects/快照
lzy loop verify                         # 证据时效审计（退出码 1 = 过期/未绑定）；逐树头哈希/脏态行
lzy evidence red <Fid> --evidence "…"   # 红半绑自己的面（waive-red --reason=一行豁免的机器形态）
lzy dag dependents <id|surface>         # 「什么依赖 X」（中央账本，只读）
lzy dag stale                           # 失效预览：对照现行复合指纹（只展示不进门）
lzy attest comparator --file <json>     # 对照判决落 attestation（HEAVY finish 强制 MATCH）
lzy policy show|explain                 # 策略身份与义务集解释（0.4.0 M1；v1 目标显示「政策裁决不适用」）
lzy gate explain                        # 统一只读门逐义务解释+快照哈希（blocked 退出码非 0）
lzy review run [--duty <id>] [--timeout-ms N] [--ack-metering]   # 受控独立评审运行器（0.4.0 M2）：隔离 HOME+候选快照，
                                        # 结构化判决落档；0=pass 且有效 / 1=blocked·invalid / 2=用法 / 3=前置不具备（不 spawn）
lzy review cleanup <runId>             # 回收死 owner 的登记凭据副本/tmp，保留转录/用量库
lzy review list                         # 在案评审运行枚举（只读；家族损坏 fail-closed 非 0）
lzy review show <runId>                 # 逐字段+发现表+原始输出指针（只读）
lzy review recheck [--fingerprint <前8>]  # 独立复核运行（0.4.0 M3）：同职责新会话重跑并产出闭候选读数
lzy review qualify <runId> --scope <声明JSON>  # 范围资格（0.4.0 M4）：声明职责范围并跑对抗挑战（十轴），
                                        # 通过=GRANTED（0）/拒绝=REJECTED 且照常落档（1）；零积分（不 spawn）
lzy review reuse <runId>                # 复用适用性（0.4.0 M4）：当前候选对 base 快照逐路径分类，
                                        # 全无关=applicable（0）/任一失效·未知·结构轴漂移=fallback 逐因（1）；
                                        # 旧运行档与资格档字节不变（只追加判断）
lzy finding list|show|resolve-request|close|diagnose|relink|reopen
                                        # 发现账本（0.4.0 M3/M4）：未关闭阻塞发现跨 reset/supersede 存续；
                                        # 关闭唯 resolve-request → review recheck → close 通道（basis 必填）；
                                        # reopen=关闭依据失效时的受控重入（closed 两态→resolve-requested，
                                        # 事件只追加，「曾关闭」历史不灭）——gate 的 closure-basis-stale 子句指路
lzy loop finish                         # 终验门：全部 done+证据新鲜+全树 clean（HEAVY 另需 MATCH 对照）；落终验 attestation 并自动归档
lzy loop export                         # 重导出证据包
lzy loop handoff --snapshot <文件>       # 登记干净交接；下个 Stop 放行一次
lzy loop cost                           # 积分成本报表（常设系数+促销 overlay，只读）
lzy loop list [--root <目录>]           # 只读扫同级仓的目标循环
lzy loop history                        # 目标谱系（证据包∪存根∪尾注，只读）
lzy loop abandon | lzy loop reset       # 放弃 / 清状态
```

- `lzy loop plan` 解析 N/F 清单并拒绝待定（TBD）项。评审判决用
  `--review "plan-reviewer: PASS …"` 传入；`REVISE` 判决即使 `--force` 也不越过，
  HEAVY 目标（落盘 tier）无 PASS 评审被机器拒。采纳还要过**人权门**（0.1.1，
  ADR-0018）：首次采纳被拒并给出短码（planHash 前 8 位）——把「批准 <短码>」原句
  转给用户，等用户消息到达（批准记录只能由 UserPromptSubmit 钩子在真实用户消息上
  写入，模型自跑命令或手写文件都不算数）后重跑采纳即过；批准后改计划文件=批准作废，
  重采纳出新高码。LIGHT/HEAVY 双档同门。采纳即快照计划到
  `.lazyzcode/loop/snapshots/<slug>.md` 并绑 `goal.planHash`（评审记录同带——
  评审绑被评审物；修订后复采纳必须重跑评审）。条目行下一行的 `deps: N1,N2` 声明前置
  依赖——引用必须存在，自指/成环/孤儿 `deps:` 行都会被响亮拒绝（正文要引用
  语法？行尾加 `<!--lzy:allow-->`）。
- `lzy loop start` 冻结基线 tree hash；漂移对照它报告。
- F 项的 `lzy step done` 不带 `--evidence` 会被拒。带新证据重跑即重绑定
  （标记 ↻ 重取证）。
- `lzy loop verify` 是终验门的只审计变体（证据过期/未绑定/无目标时退出码 1）。
- `lzy loop claim` 为同目标多工人提供匿名步级认领：48h 互斥、按计划 `deps:` 依赖边
  做阻塞校验、`lzy step done` 自动释放、`--release` 提前释放、无参列可认领集
  （`lzy loop status` 标注 `[claimed]`/`[blocked: …]`）。
- `lzy loop handoff --snapshot <文件>` 登记干净交接：下个 Stop 一次性消费标记并
  放行，不消耗续跑预算（目标保持 executing，状态在盘）。快照须已存在且 2h 内
  有改动，并含 7 个强制节（剩余步骤/下一步动作/目标与进度/脏树清单/tree hash/
  风险与坑/复归指令；缺节或空节拒收，模板见 zw 技能 Continuation 节）；`lzy loop reset` 清扫残留标记（abandon 留着不动；重开循环前先 reset）。
  每次登记与消费会在 `.lazyzcode/loop/metrics.json` 累加匿名计数
  （`registered`/`consumed`，无会话身份）；计数跨 reset 永续，
  在 `lzy status`/`lzy loop status` 可见。
- `lzy loop risk <level>` 登记目标 risk_class（0.2.0，ADR-0020）：`low|med|high|
  restricted` 只升不降。HIGH/RESTRICTED 禁入无人值守车道（drive 入口机器门执法；
  triage 自评仍是协议文本）——执行中升到 HIGH+ 即 SUSPENDED_RISK 信号：收束交回人工。
- 多树并行（各 worktree 独立槽位各立目标）0.2.0 起为受支持形态：各树账本互盲
  （各自 `.lazyzcode/` 持自己的证据包与 attestation——用 `lzy loop list --root`
  旁视兄弟仓），而未合并旁支上的 `Goal:` 尾注提交已计入 history/salvage/doctor
  账本（`git log --all`）。
- `lzy loop list` 是只读诊断：扫一级同级目录（默认锚=当前目录的父目录，含自身；
  `--root` 可覆盖），打印各仓的目标 slug、状态、步骤进度、认领、新鲜度与存根。
  单个仓状态文件读不出不炸全局——该行显示「版本不符」。
- `lzy loop abandon` 放弃但留档；`lzy loop reset` 清状态（含会话计数与孤儿
  临时文件），下一个循环才能开。

## 计划门

计划是带两类条目的 markdown 清单：

```markdown
- [N1] 在 src/api/export.ts 实现导出接口
- [N2] 实现 CSV 序列化与引号转义规则
deps: N1
- [F1] `curl localhost:3000/export` 返回 200 且可按 CSV 解析（qa-executor）
```

- **N 项**（实现项）描述工作。
- **F 项**（终验项）指名一个**真实表面**和将在其上取的证据。没有 F 项的计划
  过不了门。
- **subjects（可选，多树目标）**：计划头 `subjects: <路径>` 行——每行一路径、
  仅计划头（首个条目之前）、相对路径按宿主根解析。每根必须存在、是 git 仓、
  与宿主无包含关系（只认兄弟仓根）。声明的 subject 进入证据指纹与 finish 闸门；
  中途 add/remove 会使全体已录 F 证据过期。
- **依赖边（可选）**：条目行下一行的裸小写 `deps:` 列出大小写敏感的 N/F 条目
  id（自动去重）。未知引用、自指、成环、孤儿 `deps:` 行一律响亮拒绝。
- 计划必须**决策完备**：无 TBD、无「回头再定」。待定项在采纳时即被拒。
  （若计划确实需要这个字面量，行级 `<!--lzy:allow-->` 标记可豁免。）
- HEAVY 目标（落盘 tier）还要经 `--review` 记录一条 **plan-reviewer PASS**——
  机器在采纳时点执法：任意非 PASS 串（含不带评审）一律拒，`--force` 不越过。
  评审者核查决策完备性、隐藏风险、以及每个 F 项是否指名了可取证的表面。

## 已知未知

决策完备指「没有悬而未决的抉择」，不是「没有未验证的前提」。HEAVY 计划因此
以一节显性的**已知未知**收尾：列 1–3 条计划默默依赖的假设，每条带**证伪
途径**——什么信号证明它错、怎么查。写「无」可以，但须一行说明扫过哪里。

这节与计划门互补而非放松：它陈述的是未验证前提，不是推迟的决策——门照样
逐行扫描全节，段内出现真正的 TBD 与任何其他行一样被拒。评审者对照隐藏风险
审它：每条是否可证伪、「无」是否可信？

## 证据纪律

- 证据来自**真实表面**：某条 CLI 的 stdout、某个 HTTP 返回、一张截图——不是
  模型自己的总结，也不只是「测试全绿」（测试运行只是众多表面之一）。
- 证据绑定**复合指纹**——{host}∪subjects 每根 `git rev-parse HEAD^{tree}`
  头树哈希按 realpath 排序串接后的 sha256。**先提交，再取证。** 未提交的改动
  不算数；任一 subject 树变化（或 subject 集本身增删）都使证据过期。
  legacy 证据（0.0.8 前录取）按单树 host 比对，行为不变。
- **双证据（红绿两半）**。默认每条 F 项断言要两半证据：**红**半=改动前状态
  上断言失败的取证（动手改之前先取），**绿**半=改动后通过的取证。表面确实
  构造不出反态的，在证据文本里写一行豁免说明——豁免要讲理由，不是静默跳过。
  0.1.0 起红半可声明 **harness**（取证程序串，`--harness "<命令>"`）：哈希入
  账本，红绿两半程序不同源会被标记——HEAVY 目标在 finish 直接拒（INV-08）。
  HEAVY finish 还拒「锚定绿半无任何红半或豁免」的 F 项（INV-09）：缺红不得以
  补绿收口——把红半补录上（事后补也行，账本会把它反向配对到现行锚定绿），
  或诚实豁免。
- 代码一变，旧证据*按构造*过期。终验门重查新鲜度，拒绝过期与未绑定证据。
- 取证产物（截图/响应转储）用 `--evidence-file` 随证据入账：`lzy` 复制进
  `.lazyzcode/evidence/` 并绑定 sha256（每 F 项 ≤4 个）；`lzy loop finish`
  自动归档证据包到 `.lazyzcode/evidence/<slug>.report.md`——原子化：报告先写、
  goal 后置 done，归档失败目标保持 executing 并给恢复指引（不再是「⚠ 失败但
  done 已置」）。完整性闸门另要求 {host}∪subjects 每根 clean——脏/missing/
  git 报错一律拒（无绕过 flag）。`lzy loop export` 随时重导出。
- `lazyzcode:qa-executor` 代理为此而生：派它去跑取证，并原样报告它实际观察到
  的东西——命令与原始输出。它的天职是对抗证据造假。
- **证据对照（comparator）**。存在性与新鲜度是机器门；证据是否真的**证明了**
  断言所言，没有 CLI 读得懂语义——所以 HEAVY 目标 finish 前派 `qa-executor`
  做对照：逐 F 项把断言对着已取证据判，`不匹配`就回去真重取证（或诚实修计划）。
  证了一个差一点的定理，仍然不等于证了那一个。

## 续跑预算

ZCode 给每会话一个 **3** 次 stop-continuation 的共享池，后台任务通知也从这里
扣。LazyZCode 的 Stop 钩子每会话至多花 **2** 次，有意预留 1 次。计数按
`sessionId` 隔离（曾有一个全局计数的探针劫持了无关会话——这条约束现在是结构性的）。
钩子任何异常一律 **fail-open**：循环绝不困住不属于它的会话；预算花完后用户的
明确停止永远赢。

SessionStart 重注入循环状态，新会话接着上一个停下的地方干。

## 项目记忆

对一个没人画过地图的代码库做 HEAVY 规划，是在浪费计划门。`lazyzcode:init-deep`
——插件的第二个技能——构建**分层项目记忆**：一张根 `AGENTS.md` 地图，加上
够格子目录的分层地图（构建入口、直接文件数 > 40 的目录、根文件已提及的目录）。
ZCode 原生读取 `AGENTS.md`，地图免费搭进每一个未来会话——不需要任何钩子。

技能的契约是保守的：先出草稿，你点头才写盘；已有文件只给补丁建议、绝不覆盖；
不写密钥、不写本机路径。它只动 `AGENTS.md` 这一层——个人教训在 zw 收尾时归
宿主原生 memory。

`lzy agents-md` 列出够格目录与覆盖缺口；`lzy doctor` 的 `agents-md` 行巡逻
采纳情况（warn-only：没有根地图的仓库是 skip，不催）。HEAVY 规划在有地图时
先看地图。

## 无人值守

无人值守就是同一个目标循环挂上日程。引擎自带自动化以 `zw 继续（无人值守：…）`
唤起新会话；唤起节奏天然错峰——`lzy doctor` 的 `schedule` 行从你实测的限流
集中时段反推对侧 8 小时窗口，再对照已知平台高峰计价表（GLM/DeepSeek，写死的
UTC+8 静态表、人工维护）标注重叠并给出计价安全窗。计价表会过期——把该行当作
「实测限流 + 声明式计价」，不是保证。

护栏是结构性的，不是口头承诺：无人值守会话**只继续已开的目标**——绝不注册
新目标、绝不写或采纳计划，因为决策完备门需要人。没有可继续的目标就干净退出；
唤起本身受续跑预算、429 判死、串行子代理、≥1 小时间隔约束。

0.2.0 起唤起内还有**执行通道**：`lzy loop drive` 在一次唤起内拉起多个 headless
引擎段、逐段推进 executing 目标。段间查门——运行持分钟级租约（单运行时互斥、
心跳续期），每次运行配新开一份墙钟+积分预算（积分轴按本运行逐段 sessionId 用量计——账号级滚动水位只作
`lzy doctor` 建议行），HIGH+ 风险目标在 spawn 之前就被
机器拒。每段的 `lzy` 写都带本运行 fence 令牌——被接管的运行写路径 fail-closed
停手，绝不污染循环状态。收束干净且可枚举：`done`、预算尽、段数尽、连续两段
零推进（stuck）——另有两因只存在于**休眠 H3R 原型的车道**（原型休眠时恒不出现）：高危步
停摆（`h3r`）、或在工具边界被拦下的高危命令（`PreToolUse`）——除 done 外的每次收束都由机器自写 7 字段交接快照并登记标记，
下一会话（或人工 `zw 继续`）从盘面接续。`lzy doctor` 的 `drive` 行报告本机通道
可用性：

```
lzy loop drive [--wall-ms N] [--max-segments N] [--mode m] [--workers N | --fast]
```

**workers 波编排（0.2.4）。** `lzy loop drive --workers N`（糖 `--fast`≡N=2）每波在兄弟
worktree 上拉起 N 条工人链：步按认领门分派，工人各自在自己的 worktree 提交，波终 merge
回宿主并对全部已取证 F 项屏障重锚。合并冲突走干净收束、分支留人工。入口前提=env-auth
且 H3R 唤醒开关关闭；实测代价 turns≈2×、小任务可能反慢——启用前读实验报告
（`docs/reviews/2026-fast-exp-report.md` §1.3）。

宿主自动化仍是**唯一定时唤起面**——drive 是醒着之后跑的东西（也是你在无人值守
窗口里可以自己跑的）。

夜间战报不必等开电脑：把结果推到**你自己的** IM 机器人 webhook（零服务端，
`lzy` 不内置任何通知通道），配方见[无人值守回执](../unattended-notify.md)。

## 纪律角色

三只只读角色随插件 `agents/` 目录分发，引擎自动发现。用 Agent 工具以角色作
`subagent_type` 派发：

| 角色 | 用途 |
| --- | --- |
| `lazyzcode:explorer` | 计划前侦察：摸清相关代码区，用 `file:line` 证据回答规划者的问题。大仓库可走 codegraph 索引。 |
| `lazyzcode:plan-reviewer` | 计划评审门：审计决策完备性、N/F 合法性、F 项真实表面、隐藏风险。返回 `VERDICT: PASS` 或 `VERDICT: REVISE`。 |
| `lazyzcode:qa-executor` | 证据执行：在真实表面跑一项 F 项验证，原样报告实际观察——命令与原始输出。对抗证据造假。 |

三只全部只读：不改代码，其价值在于结论来自仓库本身，而非主代理的假设。

## 钩子与生命周期

| 钩子 | 事件 | 干什么 |
| --- | --- | --- |
| `session-start.js` | SessionStart | 重注入目标循环状态，新会话接续上一个。 |
| `trigger.js` | UserPromptSubmit | 分层触发匹配；命中发起则注入 zw 引导。 |
| `comment-checker.js` | PostToolUse（Edit/Write） | 对新内容中的 `TODO`/`FIXME`/`XXX`/`HACK` 标记与调试残留（`console.log`、`console.debug`、`debugger`）做提示。每次至多 5 处、300 字符、只提示不阻断——且只在有开放目标循环的工作区生效。 |
| `stop.js` | Stop | 循环开着时带剩余步骤上下文请求续跑（每会话至多 2 次）；一次性消费交接标记并放行（不耗预算）。 |
| `tripwire.js` | PostToolUseFailure | 同工具失败连击绊线：同一工具反复失败/空转时告警一次（工具空转逃逸契约的执法面）；只提示不阻断。 |
| `h3r-pretool.js` | PreToolUse（Bash） | 命令层 H3R 门，**默认休眠**：只在无人值守 `lzy loop drive` 段内（drive 注入的 `LZY_SEGMENT_ID` 在场）且 `LZY_ABLATE_H3R_PRETOOL` 为 `1`（**反向开关**，与家族语义相反）时生效——命令文本命中 H3R 词表即 deny，并写命中标记供 drive 干净收束消费（7 字段快照、exit 0）。交互会话没有 drive 注入的段标——以免门为常态，前提是 env 卫生（门校验 `<整数>:seg-<整数>` 形状，残留 export 降级为无门），且它就是恢复路径（ADR-0022）。 |

六条命令都经 `plugin/hooks/run-hook` 启动：引擎用*自己的*环境拉起钩子，而
GUI 直启的 ZCode 可能 PATH 里没有 `node`。一份清单服务两个平台家族——POSIX
shell 执行无扩展名的 `run-hook` 脚本，Windows 的 cmd.exe 经 PATHEXT 把同一
名字解析到 `run-hook.cmd` 孪生。启动器在 POSIX 兜底 nvm（取最高版本）与
Homebrew 位置（Windows 兜底 nvm-windows 与 Program Files），落空则记
`/tmp/lzy-hook-launcher.log`（Windows 为 `%TEMP%\lzy-hook-launcher.log`）并以
0 退出（fail-open）。`lzy doctor` 的 `hook-node` 检查报告解析结果。

## 限流纪律

GLM 套餐实行**账号级**并发限流（`[1302]` / 429）。没有可以配置绕开的固定阈值：
实测余量随套餐档位、时段、账号状态浮动——`lzy doctor` 从引擎日志（近 2 日）实测，
报告去重后的 429 **回合**、判死回合、最长连撞，以及（数据连贯时）经验并发带
（「N 会话干净 / M 会话撞线」）。仅警告，不翻退出码。

zw 技能承载的行为规则：

- **一次只跑一个目标循环**；并行主会话宜少。
- 子代理并行度**靠实测、不靠猜**：`lzy loop start` 用同一份实测数据打印
  「并发纪律」行——刚撞线或处于实测集中段→串行；连贯干净经验带→≤2；
  窗内零 429 时→≤2（技能默认，仅限独立取证）。
- **风险压过配额**：配额压力可以在 triage 时选 LIGHT，但绝不降低 HEAVY 的风险
  门槛。
- 被 429 判死（引擎重试耗尽判回合死）后：干净收尾，等几分钟，`zw 继续`——
  循环状态还在。
- **传输死亡是另一族**：请求根本没出本机（`ENETDOWN` 等，引擎常误标
  「不可重试」）。恢复契约同款——干净收尾即可，`.lazyzcode/` 分毫无损；
  `lzy doctor` 的 `transport` 行给它单独记账（不与限流混算）。
- **内容审核杀流是第三族**：请求正常开流、模型生成中途被服务端内容审核掐断
  （`1301`，输入或生成内容皆可能触发；引擎常误标 `reason=unknown`）。这类
  死亡**原地重试必复现**——干净收尾后换新会话，或换一种问法让模型换条推理
  路径；`lzy doctor` 的 `content` 行单独记账（不与限流混算）。
- **仓库 Wiki 生成共用你的池**：桌面端的仓库 Wiki 功能以后台 lane 跑在同一
  账号模型配额上——大 wiki 生成期间，别再叠加密集的无人值守唤起。

**无人值守（宿主自动化）**：挂载方式与只继续协议见[无人值守](#无人值守)；窗口来自 `lzy doctor` 的 `schedule` 行——实测集中段对照声明式计价高峰表，
不是拍脑袋。

## CLI 参考

项目记忆：`lazyzcode:init-deep` 技能生成分层 AGENTS.md 地图（根 + 有资格子目录），
**草稿先行**——未经你点头不落任何盘；`lzy doctor` 每次跑都巡逻覆盖。

```
lzy install                     部署插件 + 注册表 + 官方启用
lzy sync [--watch]              重新部署载荷（热重载；--watch 持续监听）
lzy status                      快速体检（退出码 0 = 无 fail 级检查）
lzy doctor                      深度本地诊断（零遥测）
lzy uninstall                   删缓存 + 注册表条目
lzy loop register <slug> --title <标题> [--tier heavy]   建目标（planning；HEAVY 无 PASS 评审机器拒）
lzy loop plan <文件> [--review <判决>] [--force]   采纳 N/F 清单（快照+绑 planHash）
lzy loop supersede <文件> [--review <判决>]   执行中改计划的 forward-only 出口（旧 attempt 置 superseded、开新代次，采纳门重走）
lzy loop start                  planning → executing；记录基线 tree hash + 打印实测并发纪律行
lzy loop subject add <路径>     声明兄弟仓根（仅 executing；校验+去重）
lzy loop subject remove <路径>  移除 subject（missing 死锁出口）
lzy loop subject list           列 subject 集
lzy loop tier heavy             tier 升级，只升不降（机器门=采纳时点）
lzy loop claim [<id>] [--release]  步级认领（多工人；阻塞校验；48h 互斥）
lzy loop risk <level>              risk_class 升级（low|med|high|restricted；只升不降；ADR-0020）
lzy loop lease acquire|heartbeat|release|reclaim  运行级认领（分钟级互斥；fence 令牌；
                                  reclaim=僵尸租约出口；ADR-0020）
lzy loop budget init|spend|remaining  运行预算（墙钟限制＋积分近似限制；ADR-0020/0027）
lzy loop status                 进度、下一步、证据新鲜度、tier/subjects/快照
lzy policy show|explain         策略身份与义务集解释（0.4.0 M1；v1 目标显示「政策裁决不适用」）
lzy gate explain                统一只读门逐义务解释+快照哈希（blocked 退出码非 0）
lzy review run|list|show|recheck|qualify|reuse  受控独立评审运行器+范围资格复用（0.4.0 M2/M3/M4）：run=隔离 HOME+候选快照
                                真实评审落档（0=pass 且有效/1=blocked·invalid/2=用法/3=前置不具备不 spawn）；
                                list/show=只读枚举与逐字段面；recheck=独立复核+闭候选对账；
                                qualify=声明范围跑十轴对抗挑战；reuse=复用适用性逐路径分类
lzy finding list|show|resolve-request|close|diagnose|relink|reopen
                                发现账本（0.4.0 M3/M4）：未关闭阻塞发现拦 finish 且跨 reset/supersede/
                                别名存续；关闭唯 resolve-request→recheck→close（basis 必填）；
                                连续两次无效修复翻 diagnosis-required（diagnose 记根因后重置）；
                                reopen=关闭依据失效（closure-basis-stale）时的受控重入
lzy policy reassess <义务id> --impact … --cancel-reason … --basis …
                                额外义务独立复判取消（0.4.0 M3，ADR-0033）：baseline/推导仍含/
                                未解决阻塞发现三拒面
lzy loop verify                 证据时效审计（退出码 1 = 过期/未绑定/无目标）；逐树头哈希/脏态行
lzy step done <ID> [--note <注记>] [--evidence <证据>] [--evidence-file <文件>]…
lzy loop finish                 终验门：全部 done + 证据新鲜 + {host}∪subjects 全树 clean（HEAVY 另需 MATCH 对照）；落终验 attestation+原子归档
lzy loop export                 重导出证据包（<slug>.report.md）
lzy loop cost                   积分成本报表（常设系数+促销 overlay，只读）
lzy loop list [--root <目录>]   跨仓目标循环清单（只读）
lzy loop history                目标谱系（证据包∪存根∪尾注，只读）
lzy loop attempts               attempt 世系（attempt.json ∪ 中央账本派生，只读）
lzy loop abandon                放弃，留档
lzy loop reset                  清循环状态（含会话计数、孤儿临时文件）
lzy agents-md                   AGENTS.md 分层审计（退出码 1 = 缺口/超限）
lzy version                     打印版本
```

旗标：`--note` 上限 300 字符、`--evidence` 上限 4000、`--evidence-file` 可重复
（每 F 项 ≤4 个、单个 ≤20MB）；`--force=true` 与 `--force` 等价；`--watch=<值>`
会警告（它不吃值）。

## 诊断

`lzy status` 跑基础检查；`lzy doctor` 在其上加跑深度项。退出码：**fail** 级
发现翻成 1；**warn** 与 **skip** 永不翻。

| 检查 | 含义 |
| --- | --- |
| `payload` | 仓库插件清单可读 |
| `install` | 注册表条目在且健康 |
| `files` | 部署缓存与仓库载荷逐文件一致 |
| `enabled` | 引擎把插件列为已启用 |
| `codegraph` | Codegraph MCP/CLI 在场性（缺席 = `skip`） |
| `loop` | 本目录目标循环进度（无循环 = `skip`；循环开着为 `warn`） |
| `hooks` | 钩子语法自检（worker 内 vm 解析）+ `hooks.json` 注册校验 |
| `node` | Node 版本下限（≥ 24） |
| `hook-node` | 钩子启动器从哪条路径解析 node |
| `lzy-path` | `lzy` 能否在 PATH 上解析 |
| `state` | `.lazyzcode/` 卫生（孤儿临时文件、goal 状态） |
| `claims` | 认领巡逻：谁认领了进行中目标、stuck 停拉标记；零认领 = 资格制下无人会被拉回（warn，不翻退出码） |
| `host-git` | 宿主工作区是否 git 仓（非 git 时 warn 带 `git init` 指路——证据绑定 git 树，ADR-0019） |
| `handoff` | 交接标记在场提示（下个 Stop 消费即放行） |
| `handoff-usage` | 匿名放行计数 registered/consumed（跨 reset 永续） |
| `ledger` | 提交账本巡逻：goal 起点后提交缺 `Goal:` 尾注的比例（warn，不翻退出码） |
| `waterline` | 近 5h 滚动积分 vs 自参照警戒线（sqlite3 缺席时如实报降级） |
| `orphan-wake` | 本仓 unbound wake automation 的空转巡逻（无挂载即 skip） |
| `h3r-words` | H3R 词表载荷：在场、schema 合法、与 CLI 读者同序。缺 = warn——唤醒态后果按读者分岔：drive 侧门硬拒（throw），命令层钩子 fail-open 放行（ADR-0022 失败语义） |
| `lock` | 锁竞争窗：获锁次数 / 其中需等待次数 / 等待合计与最长 / 等待超时次数（对照 `LOCK_WAIT_MS`；无样本 = skip；超时 >0 = §⑩-4 预注册触发条件命中，warn。读数为**下限**——无锁读-合-写近似计数，最可能丢增量的时刻正是拥塞最重的时刻） |
| `platform` | 按平台报引擎候选命中态（命中=ok+引擎路径） |
| `agents-md` | AGENTS.md 分层覆盖审计 + 地图落后提示（基点后覆盖域 ≥50 提交；根缺失 = `skip`；`lzy agents-md` 详单） |
| `rate-limit` | 近 2 日引擎日志的 GLM 套餐 429 压力 |
| `transport` | 传输死亡（请求未达服务端类故障，如 ENETDOWN）：独立分族计数，绝不进并发带数学 |
| `content` | 内容审核杀流（provider 内容审核中途杀流，如 1301）：独立分族计数，原地重试必复现，绝不进并发带数学 |
| `band-by-provider` | 按 provider 分桶经验带（完成侧净桶×429 脏桶）；窗内有 429 且 ≥2 provider 才出行——自身无 429 的行如实标注「无脏面样本」 |
| `cost` | 模型档位建议（「成功即降档」）：零限流窗+低滚动水位建议常规目标试轻量档；纯建议文本 |
| `schedule` | 错峰窗口建议：实测集中段反推 + 计价高峰对照与安全窗提示（UTC+8 静态表人工维护；无集中段证据 = `skip`） |

## 状态与配置

LazyZCode **没有配置文件**。一切皆推导：

| 路径 | 内容 |
| --- | --- |
| `.lazyzcode/loop/goal.json` | 当前目标：步骤、状态、证据绑定 |
| `.lazyzcode/loop/sessions/<sessionId>.json` | 每会话 Stop 钩子计数 |
| `.lazyzcode/loop/salvage/<slug>.md` | 可回收工件存根（循环 reset/abandon 时盘点：未提交改动、带尾注提交、资产指针）；`lzy loop status` 在无 goal 与有 goal 两种视图下都会显示 |
| `.lazyzcode/plans/<slug>.md` | 计划文档 |
| `.lazyzcode/evidence/` | 归档的取证材料 |
| 引擎插件缓存 | 已部署载荷（`lzy install`/`sync` 管理） |
| LazyZCode 注册表 | 安装记录（安装器管理） |

环境变量：`LZY_ZCODE_ENGINE` 整体替换默认引擎候选列表（默认：
`/Applications/ZCode.app/Contents/Resources/glm/zcode.cjs`）。这就是全部配置面。

隐私：零遥测；诊断本地计算、本地输出。

## 兼容性与限制

- 引擎探测与全安装链支持 **macOS / Windows / Linux** 三平台（ADR-0011）；
  分发矩阵按 arm64 实证（Windows 11 / Ubuntu ARM 虚拟机活体），x64 覆盖以官方
  下载矩阵文档声明。CI 矩阵 node 24 × ubuntu/windows 两腿+sqlite-floor（钉 24.0.0）在 main 常绿；
  三族测试在 win32 显式 skip（维持至 VM 实测）：SIGTERM 击杀回执语义、gh CLI
  解析语义、EACCES 权限拒绝语义（POSIX 权限位在 win32 不生效）——skip 组属支持
  边界而非已验面（M3 债 G 补核 2026-09-25：CI win32 腿执行其余全量套件绿）。
- **headless**（`--prompt`）驱动引擎需要桌面端注入的模型凭据；机制已经探针
  验证，活体 headless 验收顺延。
- **每个项目目录一个目标循环**，且已完成的循环占位直到 `lzy loop reset`。
  **同一个目录开多个会话**时：第二个目标会被 `register` 拒绝，而 `done` 的目标仍占着槽位——
  别去 `reset` 另一个会话正在跑的目标（那是它的执行状态，清掉只剩回收存根）；默认在
  同一棵树里串行。要并行跑多个目标，就给每个目标单独开一个 git worktree，且 **worktree
  建在宿主树外面**（建在树内的目录会被当成未跟踪文件，把宿主自己的 `finish` 拦掉）。
  多个会话协作同一个目标时用步级认领（`lzy loop claim`）分工，但一次只让一个写者提交——
  任何人提交都会让别人的 F 项证据过期，任何人的未提交改动都会拦住所有人的 `finish`
  （先 `lzy loop status` 看认领与脏面再动手）。
- 触发匹配有意分层——想从句中进循环，用 `lazyzcode:zw` 或 `ultrawork`。
- **旧写者仍在运行时升级到 0.6.2+**：跨进程用量账本锁随 0.6.2 落地，更早版本的
  写者不遵循该锁——别处已升级时，仍在途的 0.6.2 之前 `lzy review`／harvest 追加
  可能绕过串行化。升级前先结束或停止旧写者。缺会话身份的旧记录原样保留——对照
  来源运行档核对；账本历史从不自动改写。

## 安全与信任面

LazyZCode 在你机器上跑什么、装在哪里、以及它刻意不防什么：

- **钩子执行本地代码。** 六个生命周期事件会运行本插件的本地 Node 脚本
  （UserPromptSubmit、SessionStart、Stop、PreToolUse、PostToolUse、PostToolUseFailure）。
  其输出是对模型的**注入上下文**——模型读到的引导，不是沙箱边界。
- **安装落点是引擎官方插件缓存。** `lzy install` 把载荷落到那里，启用走引擎
  官方 CLI；LazyZCode **绝不写你的 `config.json`**（红线 1）。
- **双分发链，用户可自验。** npm：用 `npm view lazyzcode dist.integrity` 把
  tarball 完整性哈希与发布时公示的 shasum 逐字核对。市场：manifest 钉 commit
  sha（pin=sha），你装载的载荷就是被钉的那棵树。
- **威胁模型边界（明示）：** LazyZCode 防的是*偷懒*——假完成、无声弃坑；
  **不**防恶意 agent：本地账本、批准记录、续跑计数对同权限进程全部可读写。
  完整性声明的执法点是协议文本加审计环，不是防篡改硬件。

---

*LazyZCode 以 MIT 许可发布。工作流受
[lazycodex](https://github.com/code-yeongyu/lazycodex)（MIT）启发；
[oh-my-openagent](https://github.com/code-yeongyu/oh-my-openagent)（OmO，
SUL-1.0）仅贡献思想。文档结构参照 lazycodex 文档并注明出处。*
