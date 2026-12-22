# dsh-policy-brief-draft 配置与规则参考

本文档汇总 `dsh-policy-brief-draft` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/policy-brief-draft.yaml`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-policy-brief-draft` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | 内置 `rules/policy-brief-draft.yaml` | 自定义规则集 YAML 文件路径，用于覆盖或扩展内置规则 |
| `disabledRules` | `string[]` | `[]` | 按规则编号屏蔽不需要执行的规则（如 `["PB-005"]`） |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；非空时优先于 `disabledRules` |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过规则补充机构内部说明，原样写入报告 |
| `timeoutMs` | `number` | `120000` | 单次核对执行的超时上限（毫秒） |

## 工具输入参数（`policy_brief_draft`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地政策专报结构化材料路径（JSON / YAML） |
| `material` | `object` | 与 `file` 二选一 | 直接传入的政策专报结构化对象（含表头 `title`/`recipient` 与各节要点数组） |

## 内置规则清单

> 依据《党政机关公文处理工作条例》（中办发〔2012〕14号）全文逐字回填；规则仅核对结构化专报材料本身，无法验证出处真伪或数据可靠性。

| 规则编号 | 默认级别 | 依据来源 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `PB-001` | `error` | direct | 每节必须写明核心观点，不得留空 | 无额外参数 |
| `PB-002` | `warn` | principle | 每个核心观点应具备支撑依据 | 无额外参数 |
| `PB-003` | `error` | direct | 支撑依据必须注明出处来源 | 无额外参数 |
| `PB-004` | `error` | direct | 数据截止日期须可解析，且不得晚于核对基准日 | 无额外参数 |
| `PB-005` | `info` | local | 数据截止日期须落在配置的新鲜度窗口内 | `maxDays: 0`（出厂留空，默认 `skipped`） |
| `PB-006` | `warn` | principle | 建议事项应写明具体实施主体 | 无额外参数 |
| `PB-007` | `warn` | direct | 表头须声明 `title`（标题）与 `recipient`（报送对象） | 无额外参数 |
| `PB-008` | `warn` | principle | 各节要点序号须保持唯一，不得重复 | 无额外参数 |

## 自定义规则示例

```yaml
# custom-policy-brief-rules.yaml
rules:
  - id: PB-005
    severity: warn
    params:
      maxDays: 90
```
