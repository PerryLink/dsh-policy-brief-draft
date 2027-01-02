# dsh-policy-brief-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 軸1 執行隔離：Plugin Local-Only（外掛零外聯） · 軸2 端到端資料邊界：`Egress: Unknown (Host-Managed)`

## 簡介

`dsh-policy-brief-draft` 是面向 DeepSeek Harness（DSH）的政策專報要素離線核對外掛。它依據《黨政機關公文處理工作條例》（中辦發〔2012〕14號）的體例與要素要求，對結構化政策專報材料（JSON / YAML）執行本地靜態核查，涵蓋核心觀點、支撐依據、出處標註、資料截止日期、實施主體與表頭中繼資料等 8 條規則，輸出分級問題清單與跳過項明細。

> **依據與邊界聲明**：內建規則依據《黨政機關公文處理工作條例》（中辦發〔2012〕14號）全文逐字回填，分為 3 條 `error`、4 條 `warn` 與 1 條 `info`。外掛僅核對輸入的專報結構化材料本身，無法驗證所引出處的真實性或統計資料的可靠性；資料時效視窗規則（`PB-005`）出廠 `maxDays: 0` 預設留空跳過，需按報送單位口徑自行設定。結果僅作編審自查參考，不替代公文審核與定性結論。

![dsh-policy-brief-draft 工具卡片截圖](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

2. 在對話中直接讓助手執行自帶範例（`samples/quickstart/input/PB-001-unsafe.json`），或在倉庫根目錄執行本地腳本快速驗證：

```bash
node samples/quickstart/run.mjs
```

範例核對預期輸出 `1 issue(s) — error 1, warn 0, info 0` 與 `skipped: 2`。

![快速上手執行結果截圖](docs/assets/quickstart.png)

## 核心能力

- **觀點與依據齊備性核查（`PB-001`、`PB-002`）**：逐節檢查是否寫明核心觀點，並核對每條觀點是否配有支撐依據。
- **出處與資料時效校驗（`PB-003`、`PB-004`、`PB-005`）**：校驗支撐依據是否註明出處、資料截止日期是否可解析且不晚於核對日，並支援透過 `maxDays` 啟用資料新鮮度視窗檢查。
- **報送規範與結構自洽（`PB-006`、`PB-007`、`PB-008`）**：檢查建議事項是否明確實施主體、表頭是否宣告 `title` 與 `recipient`，以及各節要點序號是否唯一。
- **分級報告與可追溯跳過說明**：嚴格區分 `error`、`warn`、`info` 三個級別，並對因未設定本地口徑而跳過的規則輸出清晰原因。

## 工作原理

外掛以純離線唯讀方式讀取使用者指定的 JSON/YAML 政策專報材料（或直接傳入的 `material` 物件），載入內建或自訂 YAML 規則集，依序執行 8 條結構與時效規則，最終彙總問題列表、分級計數及跳過清單回傳給 DSH 工具卡片與對話上下文。

![dsh-policy-brief-draft 工作流程圖](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## 命令、工具與介面

| 工具名 | 必填輸入 | 輸出摘要 |
| --- | --- | --- |
| `policy_brief_draft` | `file`（本地 JSON/YAML 路徑）或 `material`（結構化物件）二選一 | `issueCount`、分級統計（`error` / `warn` / `info`）、問題定位與 `skipped` 列表 |

完整參數說明與內建規則表請參閱 [docs/configuration.md](docs/configuration.md)。

## 設定

預設開箱即用，無需額外設定即可執行 7 條內建核心規則；如需啟用資料時效視窗（`PB-005`）或按單位口徑屏蔽/限定規則，可在 DSH 外掛設定中調整 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（預設 `120000` 毫秒）：

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

所有設定項與自訂規則範例詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線零外聯**：`network: false`、`writes: []`、`external: []`，不存取網際網路、不呼叫外部 API、不修改本地檔案。
- **最小讀取範圍**：僅讀取使用者透過 `file` 明確指定的材料檔案或自訂規則檔案。
- **內容真實性邊界**：僅校驗欄位是否存在、日期是否合規及序號是否重複，不核實引用文獻、政策文號或統計數字的真實性。
- **安全回報**：請參閱 [SECURITY.md](SECURITY.md)。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行平台**：Windows、macOS、Linux（純 ESM，零執行期外部依賴）

## 擴充與進階

- **自訂單位口徑**：複製 `rules/policy-brief-draft.yaml`，為 `PB-005` 設定合理的 `maxDays`（例如 90 天或 180 天）並透過 `rulesFile` 掛載。
- **按場景子集核查**：結合 `onlyRules` 或 `disabledRules` 在初稿階段僅檢查核心觀點與出處，在定稿階段開啟全量校驗。
- **排錯指南**：請見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**為什麼預設執行範例會出現 `skipped` 項？**
`PB-005`（資料新鮮度視窗）出廠 `maxDays: 0`，因不同報送管道對資料時效要求差異較大，未設定具體天數前會自動跳過並在報告中標註；部分規則在缺失對應可選欄位時也會標記跳過而非誤報。

**可以直接傳入 Word 或 PDF 專報檔案嗎？**
目前 `policy_brief_draft` 工具僅接受結構化 JSON 或 YAML 材料。建議先在 DSH 中將文件要點擷取為 JSON/YAML，再呼叫本外掛執行規則核查。

**結果中的 `error` 和 `warn` 有什麼區別？**
`error` 對應條例中明確的必備要素（核心觀點、出處標註、有效資料截止日期），`warn` 對應行文完整性與結構自洽建議（依據匹配、實施主體、表頭宣告、序號唯一性）。

## 生態與互操作

`dsh-policy-brief-draft` 屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-gongwen-flow-check`、`dsh-gongwen-word-check` 及 `dsh-evidence-check` 等外掛搭配使用。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

變更歷史見 [CHANGELOG.md](CHANGELOG.md)。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
