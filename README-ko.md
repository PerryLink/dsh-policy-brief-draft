# dsh-policy-brief-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-policy-brief-draft`는 정책 브리핑 초안을 위한 DeepSeek Harness(DSH) 오프라인 구조 검증 플러그인입니다. 《당정기관 공문처리 공작조례》(중판발〔2012〕14호)의 체제와 요소 요구사항을 바탕으로 구조화된 JSON/YAML 정책 브리핑 자료에 대해 핵심 주장, 근거, 출처 표기, 데이터 기준일, 실행 주체 및 헤더 메타데이터 등 8개 규칙을 로컬 정적 검증합니다.

> **근거 및 경계 안내**: 내장 규칙은 《당정기관 공문처리 공작조례》(중판발〔2012〕14호) 원문에 대응하며 `error` 3개, `warn` 4개, `info` 1개로 구성됩니다. 본 플러그인은 입력된 구조화 자료만 검사하며 인용 출처의 진위나 통계 신뢰성은 검증하지 않습니다. 데이터 최신성 규칙(`PB-005`)은 기본값 `maxDays: 0`(기본 건너뜀)으로 제공되므로 제출 기관 기준에 맞게 설정하세요. 결과는 편집 사전 점검 참고용이며 공식 심사를 대체하지 않습니다.

![dsh-policy-brief-draft 도구 카드](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## 빠른 시작

1. DeepSeek Harness에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

2. 채팅에서 내장 샘플(`samples/quickstart/input/PB-001-unsafe.json`)을 실행하거나 저장소 루트에서 로컬 스크립트를 실행합니다:

```bash
node samples/quickstart/run.mjs
```

예상 출력: `1 issue(s) — error 1, warn 0, info 0` 및 `skipped: 2`.

![빠른 시작 검증 출력](docs/assets/quickstart.png)

## 핵심 기능

- **주장 및 근거 완비성 점검(`PB-001`, `PB-002`)**: 각 절에 핵심 주장이 명시되어 있는지, 각 주장에 뒷받침 근거가 있는지 확인합니다.
- **출처 및 데이터 최신성 검증(`PB-003`, `PB-004`, `PB-005`)**: 근거의 출처 표기, 데이터 기준일의 유효성 및 점검일 이전 여부를 확인하고 `maxDays` 최신성 창을 지원합니다.
- **제출 메타데이터 및 구조 일관성(`PB-006`, `PB-007`, `PB-008`)**: 제언의 실행 주체 명시, 헤더의 `title` 및 `recipient` 선언, 항목 번호 고유성을 점검합니다.
- **심각도 분류 및 건너뜀 투명성**: `error`, `warn`, `info`를 명확히 구분하고 미구성 조건으로 건너뛴 규칙과 사유를 보고합니다.

## 작동 방식

사용자가 지정한 JSON/YAML 정책 브리핑 파일(또는 인라인 `material` 객체)을 오프라인 읽기 전용으로 읽어 내장/사용자 정의 YAML 규칙 팩의 8개 규칙을 결정론적으로 실행하고 문제 목록, 심각도 집계 및 `skipped` 요약을 DSH 도구 카드에 반환합니다.

![dsh-policy-brief-draft 워크플로](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## 명령, 도구 및 UI

| 도구 | 필수 입력 | 출력 요약 |
| --- | --- | --- |
| `policy_brief_draft` | `file`(로컬 JSON/YAML 경로) 또는 `material`(구조화 객체) | `issueCount`, 심각도 집계(`error` / `warn` / `info`), 문제 상세 및 `skipped` 목록 |

전체 매개변수와 규칙 카탈로그는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

기본 설정으로 7개 핵심 규칙이 즉시 동작합니다. 데이터 최신성 창(`PB-005`) 활성화나 규칙 조정이 필요하면 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본 `120000` ms)를 설정하세요:

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

전체 구성 옵션은 [docs/configuration.md](docs/configuration.md)에 문서화되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인 및 읽기 전용**: `network: false`, `writes: []`, `external: []`을 선언하며 외부 요청이나 파일 수정이 없습니다.
- **제한된 파일 접근**: `file`로 명시 전달된 자료와 설정된 `rulesFile`만 읽습니다.
- **사실 검증 미수행**: 구조 완비성, 날짜 유효성, 번호 고유성만 검사하며 인용 문헌이나 통계 수치의 사실 여부는 검증하지 않습니다.
- **보안 제보**: [SECURITY.md](SECURITY.md)를 참고하세요.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **플랫폼**: Windows, macOS, Linux (순수 ESM, 런타임 의존성 없음)

## 확장 및 고급 사용

- **기관별 규칙 팩**: `rules/policy-brief-draft.yaml`을 복사해 `PB-005`의 `maxDays`(예: 90일 또는 180일)를 설정하고 `rulesFile`로 지정합니다.
- **단계별 검토 프로필**: 초안에서는 `onlyRules` 또는 `disabledRules`로 핵심 주장/출처만 점검하고 최종본에서 전체 점검을 수행합니다.
- **문제 해결**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)를 참고하세요.

## FAQ

**왜 빠른 시작 샘플에서 `skipped` 항목이 보고되나요?**
`PB-005`(데이터 최신성 창)는 제출처별 기준이 달라 기본값 `maxDays: 0`으로 건너뜁니다. 선택 필드가 없는 규칙도 오탐을 막기 위해 건너뜁니다.

**Word나 PDF 파일을 직접 입력할 수 있나요?**
현재 `policy_brief_draft`는 구조화된 JSON 또는 YAML 입력만 받습니다. 먼저 DSH에서 요점을 JSON/YAML로 추출한 뒤 호출하세요.

**`error`와 `warn`의 차이는 무엇인가요?**
`error`는 조례상 필수 요소(핵심 주장, 출처, 유효한 데이터 기준일)에, `warn`은 완성도 및 일관성 개선 항목(근거 짝짓기, 실행 주체, 헤더, 번호 고유성)에 해당합니다.

## 생태계 및 상호운용성

`dsh-policy-brief-draft`는 PerryLink DeepSeek Harness 플러그인 제품군의 일부이며 `dsh-gongwen-flow-check`, `dsh-gongwen-word-check`, `dsh-evidence-check`와 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

변경 이력은 [CHANGELOG.md](CHANGELOG.md)에 있습니다. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
