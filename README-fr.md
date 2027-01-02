# dsh-policy-brief-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-policy-brief-draft` est un plugin hors ligne de vérification structurelle pour DeepSeek Harness (DSH) dédié aux notes de synthèse politique. Fondé sur le *Règlement sur le traitement des documents officiels des organes du Parti et du gouvernement* (Zhongbanfa [2012] n° 14), il valide des notes structurées en JSON/YAML à travers 8 règles couvrant thèses centrales, preuves à l'appui, citations de sources, dates de clôture des données, organismes responsables et métadonnées d'en-tête.

> **Avis de normes et de limites** : Les règles intégrées correspondent mot pour mot au règlement Zhongbanfa [2012] n° 14 (3 `error`, 4 `warn`, 1 `info`). Le plugin inspecte uniquement le matériel structuré fourni et ne vérifie ni l'authenticité des sources ni la fiabilité statistique. La règle de fraîcheur des données (`PB-005`) est livrée avec `maxDays: 0` (ignorée par défaut) afin que chaque organisation fixe son propre délai. Les résultats servent de pré-contrôle éditorial et ne remplacent pas la validation officielle.

![Carte d'outil dsh-policy-brief-draft](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

2. Exécutez l'exemple intégré (`samples/quickstart/input/PB-001-unsafe.json`) dans le chat ou lancez le script local depuis la racine du dépôt :

```bash
node samples/quickstart/run.mjs
```

Sortie attendue : `1 issue(s) — error 1, warn 0, info 0` et `skipped: 2`.

![Résultat de vérification rapide](docs/assets/quickstart.png)

## Capacités clés

- **Complétude des thèses et preuves (`PB-001`, `PB-002`)** : Vérifie que chaque section énonce une thèse centrale et signale les thèses sans preuve à l'appui.
- **Citations et fraîcheur des données (`PB-003`, `PB-004`, `PB-005`)** : Contrôle la citation des sources, la validité des dates de clôture (non postérieures à la date de contrôle) et prend en charge une fenêtre optionnelle `maxDays`.
- **Métadonnées d'envoi et cohérence structurelle (`PB-006`, `PB-007`, `PB-008`)** : Vérifie l'organisme d'exécution des recommandations, la présence de `title` et `recipient` en en-tête et l'unicité des indices de points.
- **Rapport gradué et transparence des règles ignorées** : Distingue `error`, `warn` et `info` tout en expliquant clairement chaque règle ignorée.

## Fonctionnement

Le plugin lit un fichier JSON/YAML de note politique (ou un objet `material` en ligne) en mode local hors ligne en lecture seule, charge le jeu de règles YAML intégré ou personnalisé, évalue les 8 règles de manière déterministe et renvoie la liste des anomalies, le décompte par sévérité et la liste `skipped` dans la carte d'outil DSH.

![Diagramme de flux dsh-policy-brief-draft](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## Commandes, outils et interface

| Outil | Entrée requise | Résumé de sortie |
| --- | --- | --- |
| `policy_brief_draft` | `file` (chemin JSON/YAML local) ou `material` (objet structuré) | `issueCount`, décompte (`error` / `warn` / `info`), détails et liste `skipped` |

Voir [docs/configuration.md](docs/configuration.md) pour la définition complète des paramètres et du catalogue de règles.

## Configuration

Le plugin fonctionne immédiatement avec 7 règles actives. Pour activer la fenêtre de fraîcheur (`PB-005`) ou ajuster les règles, configurez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (par défaut `120000` ms) :

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

Référence complète dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Totalement hors ligne et lecture seule** : Déclare `network: false`, `writes: []` et `external: []` — aucune requête sortante ni modification de fichier.
- **Accès limité aux fichiers** : Lit uniquement le fichier passé via `file` et le `rulesFile` configuré.
- **Aucune vérification factuelle** : Contrôle uniquement la structure, les dates et la numérotation, sans vérifier l'exactitude des sources ou chiffres cités.
- **Signalement sécurité** : Voir [SECURITY.md](SECURITY.md).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Plateformes** : Windows, macOS, Linux (ESM pur, zéro dépendance runtime)

## Extensions et usage avancé

- **Jeu de règles par organisation** : Copiez `rules/policy-brief-draft.yaml`, définissez `maxDays` sur `PB-005` (ex. 90 ou 180 jours) et chargez via `rulesFile`.
- **Revue par étapes** : Utilisez `onlyRules` ou `disabledRules` pour vérifier les éléments obligatoires dès le brouillon, puis toutes les règles avant remise.
- **Dépannage** : Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Pourquoi l'exemple rapide signale-t-il des règles `skipped` ?**
La règle `PB-005` est livrée avec `maxDays: 0` car les délais varient selon le destinataire ; elle reste ignorée tant qu'elle n'est pas configurée. Les règles dont les champs optionnels sont absents sont aussi ignorées.

**Puis-je fournir directement un fichier Word ou PDF ?**
`policy_brief_draft` attend actuellement du JSON ou YAML structuré. Extrayez d'abord les sections dans DSH en JSON/YAML avant d'appeler l'outil.

**Quelle différence entre `error` et `warn` ?**
`error` couvre les éléments obligatoires directement issus du règlement (thèse centrale, citation, date de clôture valide), tandis que `warn` signale des points de complétude et de cohérence.

## Écosystème et interopérabilité

`dsh-policy-brief-draft` appartient à la famille de plugins DeepSeek Harness de PerryLink et se combine avec `dsh-gongwen-flow-check`, `dsh-gongwen-word-check` et `dsh-evidence-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

L'historique des versions est dans [CHANGELOG.md](CHANGELOG.md). Licence [Apache-2.0](LICENSE).
