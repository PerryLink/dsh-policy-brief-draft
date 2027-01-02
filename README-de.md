# dsh-policy-brief-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin mit reinem Lesezugriff

## Überblick

`dsh-policy-brief-draft` ist ein lokales Offline-Plugin für DeepSeek Harness (DSH) zur strukturellen Vorprüfung von Policy-Brief-Entwürfen. Auf Grundlage der *Vorschriften über die Bearbeitung amtlicher Dokumente von Partei- und Regierungsorganen* (Zhongbanfa [2012] Nr. 14) prüft es strukturierte JSON/YAML-Materialien anhand von 8 Regeln zu Kernaussagen, Belegen, Quellenangaben, Datenstichtagen, Umsetzungsverantwortlichen und Kopfzeilen-Metadaten.

> **Norm- und Abgrenzungshinweis**: Die integrierten Regeln sind wörtlich aus Zhongbanfa [2012] Nr. 14 abgeleitet (3 `error`, 4 `warn`, 1 `info`). Das Plugin prüft ausschließlich das übergebene strukturierte Material und kann weder Quellenauthentizität noch statistische Zuverlässigkeit verifizieren. Die Datenaktualitätsregel `PB-005` wird mit `maxDays: 0` (standardmäßig übersprungen) ausgeliefert, damit jede Stelle ihren eigenen Zeitraum festlegen kann. Ergebnisse dienen nur der redaktionellen Vorprüfung und ersetzen keine formale Freigabe.

![dsh-policy-brief-draft Tool-Karte](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DeepSeek Harness installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/PB-001-unsafe.json`) im Chat ausführen oder das lokale Skript im Repository-Stammverzeichnis starten:

```bash
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: `1 issue(s) — error 1, warn 0, info 0` und `skipped: 2`.

![Schnellstart-Prüfausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Vollständigkeit von Kernaussage & Beleg (`PB-001`, `PB-002`)**: Prüft, ob jeder Abschnitt eine Kernaussage nennt und ob Belege vorhanden sind.
- **Quellen- & Datenaktualitätsprüfung (`PB-003`, `PB-004`, `PB-005`)**: Prüft Quellenangaben, parsbare Stichtage (nicht nach dem Prüfdatum) und unterstützt ein optionales `maxDays`-Zeitfenster.
- **Einreichungs-Metadaten & Strukturkonsistenz (`PB-006`, `PB-007`, `PB-008`)**: Prüft verantwortliche Stellen bei Empfehlungen, `title` und `recipient` im Kopfbereich sowie eindeutige Punktnummerierungen.
- **Abgestufte Schweregrade & transparente Überspringungen**: Trennt `error`, `warn` und `info` sauber und begründet übersprungene Regeln.

## Funktionsweise

Das Plugin liest eine angegebene JSON/YAML-Datei (oder ein Inline-`material`-Objekt) offline und schreibgeschützt ein, lädt das integrierte oder eigene YAML-Regelwerk, wertet alle 8 Regeln deterministisch aus und gibt Befunde, Schweregradzählung und `skipped`-Liste an die DSH-Tool-Karte zurück.

![dsh-policy-brief-draft Ablaufdiagramm](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## Befehle, Tools & Oberfläche

| Tool | Erforderliche Eingabe | Ausgabesummary |
| --- | --- | --- |
| `policy_brief_draft` | `file` (lokaler JSON/YAML-Pfad) oder `material` (strukturiertes Objekt) | `issueCount`, Zählung (`error` / `warn` / `info`), Befunddetails und `skipped`-Liste |

Vollständige Parameterdefinitionen und Regelübersicht in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Das Plugin arbeitet sofort mit 7 aktiven Kernregeln. Für das Datenaktualitätsfenster (`PB-005`) oder Regelanpassungen konfigurieren Sie `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` oder `timeoutMs` (Standard `120000` ms):

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

Alle Optionen sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Vollständig offline & schreibgeschützt**: Deklariert `network: false`, `writes: []` und `external: []` — keine ausgehenden Anfragen, keine Dateiänderungen.
- **Begrenzter Dateizugriff**: Liest ausschließlich die per `file` übergebene Datei sowie eine konfigurierte `rulesFile`.
- **Keine Faktenprüfung**: Prüft nur Struktur, Datumsangaben und Nummerierung, nicht die inhaltliche Richtigkeit zitierter Quellen oder Statistiken.
- **Sicherheitsmeldungen**: Siehe [SECURITY.md](SECURITY.md).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Plattformen**: Windows, macOS, Linux (reines ESM, keine Laufzeitabhängigkeiten)

## Erweiterungen & fortgeschrittene Nutzung

- **Organisationsspezifisches Regelwerk**: `rules/policy-brief-draft.yaml` kopieren, `maxDays` für `PB-005` (z. B. 90 oder 180 Tage) setzen und per `rulesFile` laden.
- **Mehrstufige Prüfung**: Mit `onlyRules` oder `disabledRules` im Erstentwurf nur Pflichtpunkte und vor Einreichung alle Regeln prüfen.
- **Fehlerbehebung**: Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Warum meldet das Schnellstart-Beispiel `skipped`-Regeln?**
`PB-005` wird mit `maxDays: 0` ausgeliefert, weil Aktualitätsfristen je nach Empfänger variieren; ohne Konfiguration wird die Regel übersprungen. Ebenso werden Regeln ohne optionale Zielfelder übersprungen.

**Kann ich Word- oder PDF-Dateien direkt übergeben?**
`policy_brief_draft` erwartet derzeit strukturiertes JSON oder YAML. Extrahieren Sie Abschnitte und Metadaten zuerst in DSH nach JSON/YAML.

**Wie unterscheiden sich `error` und `warn`?**
`error` steht für zwingende Elemente aus der Vorschrift (Kernaussage, Quellenangabe, gültiger Stichtag), `warn` für Vollständigkeits- und Konsistenzhinweise.

## Ökosystem & Interoperabilität

`dsh-policy-brief-draft` gehört zur PerryLink DeepSeek Harness Plugin-Familie und ergänzt `dsh-gongwen-flow-check`, `dsh-gongwen-word-check` und `dsh-evidence-check`. Gesamtkatalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

Die Versionshistorie steht in [CHANGELOG.md](CHANGELOG.md). Lizenziert unter [Apache-2.0](LICENSE).
