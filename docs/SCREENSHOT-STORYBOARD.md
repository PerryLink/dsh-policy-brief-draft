# Screenshot Storyboard — dsh-policy-brief-draft

## Existing Visual Assets

| Asset | Role | Notes |
| --- | --- | --- |
| `docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png` | Primary tool card showcase | Referenced in 11-language READMEs and `docs/MARKET-{zh,en}.md` |
| `docs/assets/quickstart.png` | Bundled quickstart output | Shows `samples/quickstart/input/PB-001-unsafe.json` (`1 issue(s) — error 1, warn 0, info 0`, `skipped: 2`) |
| `docs/assets/dsh-policy-brief-draft-flow-v5-light.svg` | Architecture workflow diagram | Offline JSON/YAML brief evaluation flow across `PB-001`–`PB-008` |

## Capture Checklist (1440x900, Sanitized)

1. **Tool Card View**: Show `policy_brief_draft` card running on `samples/quickstart/input/PB-001-unsafe.json` with synthetic policy brief data only.
2. **Severity & Skip Breakdown**: Highlight `error` / `warn` / `info` counts and `skipped` reasons (e.g., `PB-005` `maxDays: 0`).
3. **Custom Rule Pack**: Optional YAML snippet illustrating `PB-005` `maxDays` configuration via `rulesFile`.
