# dsh-policy-brief-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,214**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-policy-brief-draft)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-policy-brief-draft` 是面向 DeepSeek Harness（DSH）的政策专报要素离线核对插件。它依据《党政机关公文处理工作条例》（中办发〔2012〕14号）的体例与要素要求，对结构化政策专报材料（JSON / YAML）执行本地静态核查，覆盖核心观点、支撑依据、出处标注、数据截止日期、实施主体与表头元数据等 8 条规则，输出分级问题清单与跳过项明细。

> **依据与边界声明**：内置规则依据《党政机关公文处理工作条例》（中办发〔2012〕14号）全文逐字回填，分为 3 条 `error`、4 条 `warn` 与 1 条 `info`。插件仅核对输入的专报结构化材料本身，无法验证所引出处的真实性或统计数据的可靠性；数据时效窗口规则（`PB-005`）出厂 `maxDays: 0` 默认留空跳过，需按报送单位口径自行配置。结果仅作编审自查参考，不替代公文审核与定性结论。

![dsh-policy-brief-draft 工具卡片截图](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/PB-001-unsafe.json`，零准备直接可测)*


2. 在对话中直接让助手运行自带样例（`samples/quickstart/input/PB-001-unsafe.json`），或在仓库根目录执行本地脚本快速验证：

```bash
node samples/quickstart/run.mjs
```

样例核对预期输出 `1 issue(s) — error 1, warn 0, info 0` 与 `skipped: 2`。

![快速上手运行结果截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **观点与依据齐备性核查（`PB-001`、`PB-002`）**：逐节检查是否写明核心观点，并核对每条观点是否配有支撑依据。
- **出处与数据时效校验（`PB-003`、`PB-004`、`PB-005`）**：校验支撑依据是否注明出处、数据截止日期是否可解析且不晚于核对日，并支持通过 `maxDays` 启用数据新鲜度窗口检查。
- **报送规范与结构自洽（`PB-006`、`PB-007`、`PB-008`）**：检查建议事项是否明确实施主体、表头是否声明 `title` 与 `recipient`，以及各节要点序号是否唯一。
- **分级报告与可追溯跳过说明**：严格区分 `error`、`warn`、`info` 三个级别，并对因未配置本地口径而跳过的规则输出清晰原因。

## 工作原理

插件以纯离线只读方式读取用户指定的 JSON/YAML 政策专报材料（或直接传入的 `material` 对象），加载内置或自定义 YAML 规则集，依次运行 8 条结构与时效规则，最终汇总问题列表、分级计数及跳过清单返回给 DSH 工具卡片与会话上下文。

![dsh-policy-brief-draft 工作流程图](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，并在对话界面以结构化工具卡片展示核对结果：

| 工具名 | 必填输入 | 输出摘要 |
|---|---|---|
| `policy_brief_draft` | `file`（本地 JSON/YAML 路径）或 `material`（结构化对象）二选一 | `issueCount`、分级统计（`error` / `warn` / `info`）、问题定位与 `skipped` 列表 |

完整参数说明与内置规则表请参阅 [配置与规则参考](docs/configuration.md)。

## 配置

默认开箱即用，无需额外配置即可运行 7 条内置核心规则；如需启用数据时效窗口（`PB-005`）或按单位口径屏蔽/限定规则，可在 DSH 插件配置中设置 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（默认 `120000` 毫秒）：

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

所有配置项、规则默认级别与自定义规则样例详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线零外联**：`network: false`、`writes: []`、`external: []`，不访问互联网、不调用外部 API、不修改本地文件。
- **最小读取范围**：仅读取用户通过 `file` 显式指定的材料文件或自定义规则文件。
- **内容真实性边界**：仅校验字段是否存在、日期是否合规及序号是否重复，不核实引用文献、政策文号或统计数字的真实性。
- **安全反馈**：如发现路径处理或依赖安全问题，请参阅 [SECURITY.md](SECURITY.md)。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.7.0`
- **运行平台**：Windows、macOS、Linux（纯 ESM，零运行时外部依赖）

## 扩展与进阶

- **自定义单位口径**：复制 `rules/policy-brief-draft.yaml`，为 `PB-005` 设置合理的 `maxDays`（例如 90 天或 180 天）并通过 `rulesFile` 挂载。
- **按场景子集核查**：结合 `onlyRules` 或 `disabledRules` 在初稿阶段仅检查核心观点与出处，在定稿阶段开启全量校验。
- **批量排查与排错**：常见问题与错误码排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**为什么默认运行样例会出现 `skipped` 项？**
`PB-005`（数据新鲜度窗口）出厂 `maxDays: 0`，因不同报送渠道对数据时效要求差异较大，未配置具体天数前会自动跳过并在报告中标注；部分规则在缺失对应可选字段时也会标记跳过而非误报。

**可以直接传入 Word 或 PDF 专报文件吗？**
当前 `policy_brief_draft` 工具仅接受结构化 JSON 或 YAML 材料。建议先在 DSH 中将文档要点提取为 JSON/YAML，再调用本插件执行规则核查。

**结果中的 `error` 和 `warn` 有什么区别？**
`error` 对应条例中明确的必备要素（核心观点、出处标注、有效数据截止日期），`warn` 对应行文完整性与结构自洽建议（依据匹配、实施主体、表头声明、序号唯一性）。

## 生态与互操作

`dsh-policy-brief-draft` 属于 PerryLink 维护的 DeepSeek Harness 插件家族，可与公文流转核对（`dsh-gongwen-flow-check`）、公文用语核对（`dsh-gongwen-word-check`）及证据核查（`dsh-evidence-check`）等插件配合使用。完整 99 个家族插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

在本地拉取仓库后，可使用以下命令完成依赖安装、构建与全量质检（包含类型检查、单元测试、引文核验、README 同步检查、自包含校验与锁文件校验）：

```bash
pnpm install
pnpm run build
pnpm run check
```

变更历史见 [CHANGELOG.md](CHANGELOG.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
