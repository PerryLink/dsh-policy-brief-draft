# dsh-policy-brief-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Offline local read-only plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,214** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-policy-brief-draft); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-policy-brief-draft` is an offline structural verification plugin for DeepSeek Harness (DSH) designed for policy brief drafts. Grounded in the *Regulations on the Handling of Official Documents of Party and Government Organs* (Zhongbanfa [2012] No. 14), it validates structured JSON/YAML brief materials across 8 rules covering core claims, supporting evidence, source citations, data cutoff dates, implementing owners, and header metadata.

> **Standards & Boundary Notice**: Built-in rules are verbatim-mapped from the full text of *Regulations on the Handling of Official Documents of Party and Government Organs* (Zhongbanfa [2012] No. 14) with 3 `error`, 4 `warn`, and 1 `info` rules. The plugin inspects only the supplied structured brief material and cannot verify citation authenticity or data reliability. Data freshness rule `PB-005` ships with `maxDays: 0` (skipped by default) so each organization can configure its own reporting window. Outputs serve as editorial pre-check references and do not substitute for formal review or policy sign-off.

![dsh-policy-brief-draft tool card screenshot](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PB-001-unsafe.json`)*


2. Ask the assistant to run the bundled quickstart sample (`samples/quickstart/input/PB-001-unsafe.json`), or execute the local verification script from the repository root:

```bash
node samples/quickstart/run.mjs
```

The sample produces `1 issue(s) — error 1, warn 0, info 0` with `skipped: 2`.

![Quickstart verification output](docs/assets/quickstart.png)

## Core Capabilities

- **Claim & Evidence Completeness (`PB-001`, `PB-002`)**: Ensures every section states a core claim and flags claims lacking supporting evidence.
- **Citation & Data Freshness Checks (`PB-003`, `PB-004`, `PB-005`)**: Verifies that supporting evidence cites a source, validates parseable data cutoff dates not exceeding the check date, and supports an optional `maxDays` freshness window.
- **Submission Metadata & Structural Integrity (`PB-006`, `PB-007`, `PB-008`)**: Checks that recommendations name an implementing body, headers declare `title` and `recipient`, and bullet indices remain unique.
- **Severity-Graded Reporting with Skip Transparency**: Separates `error`, `warn`, and `info` findings while explicitly reporting skipped rules and reasons.

## How It Works

The plugin reads a user-specified JSON/YAML policy brief file (or an inline `material` object) in offline read-only mode, loads the built-in or custom YAML rule pack, evaluates all 8 rules deterministically, and returns a structured issue list, severity breakdown, and skip summary to the DSH tool card and session.

![dsh-policy-brief-draft workflow diagram](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## Commands, Tools & UI

The plugin registers 1 read-only tool in DeepSeek Harness and renders structured findings in the chat tool card:

| Tool | Required Input | Output Summary |
|---|---|---|
| `policy_brief_draft` | Either `file` (local JSON/YAML path) or `material` (structured object) | `issueCount`, severity breakdown (`error` / `warn` / `info`), issue details, and `skipped` list |

See [docs/configuration.md](docs/configuration.md) for full parameter definitions and the complete rule catalog.

## Configuration

The plugin works out of the box with 7 active core rules. To enable the data freshness window (`PB-005`) or customize active rules, configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000` ms) under the plugin node:

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

Full configuration options, rule defaults, and custom YAML examples are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Fully Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no outbound requests, external API calls, or file mutations.
- **Scoped File Access**: Reads only the material file explicitly passed via `file` and any configured `rulesFile`.
- **No Fact Verification**: Checks structural completeness, date validity, and numbering uniqueness only; it does not verify the factual accuracy of cited sources or statistics.
- **Security Reporting**: See [SECURITY.md](SECURITY.md) for vulnerability disclosure guidelines.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Package Manager**: `pnpm@11.7.0`
- **Platforms**: Windows, macOS, Linux (pure ESM, zero runtime dependencies)

## Extensions & Advanced Usage

- **Organization-Specific Rule Packs**: Copy `rules/policy-brief-draft.yaml`, set `maxDays` on `PB-005` (for example 90 or 180 days), and point `rulesFile` to your local YAML.
- **Staged Review Profiles**: Use `onlyRules` or `disabledRules` to run mandatory claim/citation checks on early drafts and full checks prior to submission.
- **Troubleshooting**: Common setup and validation issues are covered in [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Why does the quickstart sample report `skipped` rules?**
Rule `PB-005` (data freshness window) ships with `maxDays: 0` because freshness thresholds vary by recipient agency; it stays skipped until configured. Rules whose optional target fields are absent are also skipped rather than producing false positives.

**Can I pass a Word or PDF brief directly?**
`policy_brief_draft` currently expects structured JSON or YAML input. Extract the brief sections and metadata into JSON/YAML inside DSH first, then invoke this tool.

**How are `error` and `warn` severities assigned?**
`error` is reserved for mandatory elements directly backed by the regulation (core claims, citations, valid cutoff dates), while `warn` flags completeness and consistency improvements (evidence pairing, implementing owners, header fields, unique indices).

## Ecosystem & Interoperability

`dsh-policy-brief-draft` is part of the PerryLink DeepSeek Harness plugin family and pairs naturally with `dsh-gongwen-flow-check`, `dsh-gongwen-word-check`, and `dsh-evidence-check`. Browse all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

Clone the repository and run the full build and verification suite (typecheck, unit tests, citation checks, README sync, self-contained verification, and lockfile drift check):

```bash
pnpm install
pnpm run build
pnpm run check
```

Release history is maintained in [CHANGELOG.md](CHANGELOG.md). Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
