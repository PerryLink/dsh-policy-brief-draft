# dsh-policy-brief-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン

## 概要

`dsh-policy-brief-draft` は、政策ブリーフ草案向けの DeepSeek Harness（DSH）オフライン構造検証プラグインです。《党政機関公文処理工作条例》（中弁発〔2012〕14号）の体裁・要素要件に基づき、構造化された JSON/YAML 政策ブリーフ資料に対して、中核主張、根拠、出典表記、データ基準日、実施主体、ヘッダーメタデータの 8 ルールをローカル静的検査します。

> **根拠と境界に関する注意**：内蔵ルールは《党政機関公文処理工作条例》（中弁発〔2012〕14号）の本文に逐語対応し、`error` 3 件、`warn` 4 件、`info` 1 件で構成されます。本プラグインは入力された構造化資料のみを検証し、出典の真偽や統計の信頼性は判定できません。データ鮮度ルール（`PB-005`）は初期値 `maxDays: 0`（既定スキップ）のため、提出先の基準に合わせて設定してください。出力は編集前チェックの参考情報であり、公式審査を代替しません。

![dsh-policy-brief-draft ツールカード](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## クイックスタート

1. DeepSeek Harness にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

2. チャットで同梱サンプル（`samples/quickstart/input/PB-001-unsafe.json`）を実行するか、リポジトリルートからローカル検証スクリプトを実行します：

```bash
node samples/quickstart/run.mjs
```

期待出力：`1 issue(s) — error 1, warn 0, info 0` および `skipped: 2`。

![クイックスタート検証結果](docs/assets/quickstart.png)

## 主な機能

- **主張・根拠の完備性チェック（`PB-001`、`PB-002`）**：各節に中核主張が記載されているか、各主張に裏付け根拠があるかを確認します。
- **出典・データ鮮度チェック（`PB-003`、`PB-004`、`PB-005`）**：根拠に出典があるか、データ基準日が解析可能かつ検査日以前かを検証し、`maxDays` による鮮度ウィンドウも設定できます。
- **提出メタデータと構造整合（`PB-006`、`PB-007`、`PB-008`）**：提言の実施主体明記、ヘッダーの `title`/`recipient` 宣言、箇条書き番号の一意性を確認します。
- **重大度別レポートとスキップ透明性**：`error`、`warn`、`info` を明確に分け、未設定条件でスキップされたルールと理由を明示します。

## 動作の仕組み

指定された JSON/YAML 政策ブリーフファイル（またはインライン `material` オブジェクト）をオフライン読み取り専用で読み込み、内蔵またはカスタム YAML ルールパックで 8 ルールを決定論的に評価し、問題リスト・重大度内訳・スキップ一覧を DSH ツールカードへ返します。

![dsh-policy-brief-draft ワークフロー図](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## コマンド・ツール・UI

| ツール名 | 必須入力 | 出力サマリー |
| --- | --- | --- |
| `policy_brief_draft` | `file`（ローカル JSON/YAML パス）または `material`（構造化オブジェクト） | `issueCount`、重大度内訳（`error` / `warn` / `info`）、問題詳細、`skipped` 一覧 |

詳細なパラメータ定義とルール一覧は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

初期状態のまま 7 つの主要ルールが動作します。データ鮮度ウィンドウ（`PB-005`）の有効化やルール調整には `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定 `120000` ms）を設定します：

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

すべての設定項目は [docs/configuration.md](docs/configuration.md) に記載しています。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []` を宣言し、外部通信やファイル変更を行いません。
- **最小限の読み取り範囲**：`file` で明示指定された資料と設定済み `rulesFile` のみを読み取ります。
- **事実確認なし**：構造完備性・日付妥当性・番号一意性のみを検査し、引用文献や統計数値の真偽は検証しません。
- **セキュリティ報告**：[SECURITY.md](SECURITY.md) を参照してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **プラットフォーム**：Windows、macOS、Linux（純粋 ESM、ランタイム外部依存なし）

## 拡張と応用

- **組織別ルールパック**：`rules/policy-brief-draft.yaml` を複製し、`PB-005` に `maxDays`（例：90 日や 180 日）を設定して `rulesFile` で指定します。
- **段階的レビュー**：初稿では `onlyRules` / `disabledRules` で必須項目のみ検査し、最終版で全量検査を実行できます。
- **トラブルシューティング**：[TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照してください。

## FAQ

**なぜクイックスタートサンプルで `skipped` が出力されるのですか？**
`PB-005`（データ鮮度ウィンドウ）は提出先ごとに基準が異なるため既定値 `maxDays: 0` でスキップされます。任意フィールドが欠如したルールも誤検出を避けるためスキップされます。

**Word や PDF ファイルを直接渡せますか？**
現在の `policy_brief_draft` は構造化 JSON または YAML のみ受け付けます。DSH 内で要点を JSON/YAML に抽出してから呼び出してください。

**`error` と `warn` の違いは何ですか？**
`error` は条例上の必須要素（中核主張、出典、有効なデータ基準日）、`warn` は完全性と構造整合の改善点（根拠対応、実施主体、ヘッダー、番号一意性）に対応します。

## エコシステムと相互運用

`dsh-policy-brief-draft` は PerryLink DeepSeek Harness プラグイン群の一部で、`dsh-gongwen-flow-check`、`dsh-gongwen-word-check`、`dsh-evidence-check` と連携できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

変更履歴は [CHANGELOG.md](CHANGELOG.md) を参照してください。ライセンスは [Apache-2.0](LICENSE) です。
