# Policy Brief Check (dsh-policy-brief-draft)

![Tool card showcase](assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## What It Solves

Grounded in the *Regulations on the Handling of Official Documents of Party and Government Organs* (Zhongbanfa [2012] No. 14), `dsh-policy-brief-draft` validates structured JSON/YAML policy brief materials offline across 8 rules covering core claims, supporting evidence, source citations, data cutoff dates, implementing owners, and header metadata.

## Highlights

- **Claim & evidence completeness (`PB-001`, `PB-002`)**: Ensures every section states a core claim and flags claims lacking supporting evidence.
- **Citation & data freshness checks (`PB-003`, `PB-004`, `PB-005`)**: Verifies supporting evidence cites a source, validates parseable cutoff dates not later than the check date, and supports an optional `maxDays` freshness window.
- **Submission metadata & structure (`PB-006`, `PB-007`, `PB-008`)**: Checks that recommendations name an implementing body, headers declare `title` and `recipient`, and bullet indices remain unique.
- **Severity-graded & skip-transparent**: Separates 3 `error`, 4 `warn`, and 1 `info` rules while explicitly reporting skipped checks (including `PB-005` with default `maxDays: 0`).

## Try This First After Install

> Run this check with the bundled sample and tell me how many issues were found and their severity levels.

![Quickstart output](assets/quickstart.png)

## Permissions & Boundaries

- **Offline & read-only**: Declares `network: false`, `writes: []`, and `external: []` — no outbound requests, external API calls, or file mutations.
- **No fact verification**: Checks structural completeness, date validity, and numbering uniqueness only; cannot verify citation authenticity or data reliability.
- **Editorial reference only**: Outputs assist editorial pre-checks and do not substitute for formal review or policy sign-off.
