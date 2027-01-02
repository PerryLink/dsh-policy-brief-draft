# dsh-policy-brief-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,214** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-policy-brief-draft); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-policy-brief-draft` es un complemento de verificación estructural sin conexión para DeepSeek Harness (DSH) diseñado para borradores de informes de política. Basado en el *Reglamento de Tramitación de Documentos Oficiales de Órganos del Partido y del Gobierno* (Zhongbanfa [2012] n.º 14), valida materiales estructurados de informe en JSON/YAML mediante 8 reglas que cubren afirmaciones centrales, evidencia de respaldo, citas de fuentes, fechas de corte de datos, responsables de implementación y metadatos del encabezado.

> **Aviso de normas y límites**: Las reglas integradas están mapeadas literalmente del texto completo del *Reglamento de Tramitación de Documentos Oficiales de Órganos del Partido y del Gobierno* (Zhongbanfa [2012] n.º 14) con 3 reglas `error`, 4 `warn` y 1 `info`. El complemento inspecciona únicamente el material estructurado proporcionado y no puede verificar la autenticidad de las citas ni la fiabilidad de los datos. La regla de vigencia `PB-005` viene con `maxDays: 0` (omitida por defecto) para que cada organización configure su propia ventana de reporte. Los resultados sirven como referencias editoriales previas y no sustituyen la revisión formal ni la aprobación de políticas.

![dsh-policy-brief-draft tool card screenshot](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PB-001-unsafe.json`)*


2. Pide al asistente que ejecute el ejemplo incluido (`samples/quickstart/input/PB-001-unsafe.json`) o ejecuta el script de verificación local desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs
```

El ejemplo genera `1 issue(s) — error 1, warn 0, info 0` con `skipped: 2`.

![Quickstart verification output](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de afirmación y evidencia (`PB-001`, `PB-002`)**: Asegura que cada sección exponga una afirmación central y señala afirmaciones sin evidencia de respaldo.
- **Comprobaciones de citas y vigencia de datos (`PB-003`, `PB-004`, `PB-005`)**: Verifica que la evidencia cite una fuente, valida fechas de corte analizables no posteriores a la fecha de comprobación y admite una ventana opcional `maxDays`.
- **Metadatos de envío e integridad estructural (`PB-006`, `PB-007`, `PB-008`)**: Comprueba que las recomendaciones nombren un organismo ejecutor, los encabezados declaren `title` y `recipient`, y los índices de viñetas sean únicos.
- **Informe graduado por severidad con transparencia de omisiones**: Separa los hallazgos `error`, `warn` e `info` mientras informa explícitamente las reglas omitidas y sus motivos.

## Cómo funciona

El complemento lee un archivo JSON/YAML de informe de política indicado por el usuario (o un objeto `material` en línea) en modo local sin conexión y solo lectura, carga el paquete de reglas YAML integrado o personalizado, evalúa las 8 reglas de forma determinista y devuelve una lista estructurada de problemas, desglose por severidad y resumen de omisiones a la tarjeta de herramienta y sesión de DSH.

![dsh-policy-brief-draft workflow diagram](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura en DeepSeek Harness y presenta los hallazgos estructurados en la tarjeta del chat:

| Herramienta | Entrada requerida | Resumen de salida |
|---|---|---|
| `policy_brief_draft` | `file` (ruta JSON/YAML local) o `material` (objeto estructurado) | `issueCount`, desglose de severidad (`error` / `warn` / `info`), detalles de problemas y lista `skipped` |

Consulta [docs/configuration.md](docs/configuration.md) para las definiciones completas de parámetros y el catálogo completo de reglas.

## Configuración

El complemento funciona de fábrica con 7 reglas principales activas. Para habilitar la ventana de vigencia de datos (`PB-005`) o personalizar las reglas activas, configura `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (por defecto `120000` ms) bajo el nodo del complemento:

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

Todas las opciones de configuración, valores predeterminados de reglas y ejemplos YAML personalizados están documentados en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Totalmente sin conexión y solo lectura**: Declara `network: false`, `writes: []` y `external: []`: sin solicitudes salientes, llamadas a API externas ni modificaciones de archivos.
- **Acceso limitado a archivos**: Lee únicamente el archivo de material pasado explícitamente en `file` y cualquier `rulesFile` configurado.
- **Sin verificación de hechos**: Comprueba solo integridad estructural, validez de fechas y unicidad de numeración; no verifica la exactitud factual de las fuentes ni de las estadísticas citadas.
- **Reporte de seguridad**: Consulta [SECURITY.md](SECURITY.md) para directrices de divulgación de vulnerabilidades.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Plataformas**: Windows, macOS, Linux (ESM puro, cero dependencias en tiempo de ejecución)

## Extensiones y uso avanzado

- **Paquetes de reglas por organización**: Copia `rules/policy-brief-draft.yaml`, establece `maxDays` en `PB-005` (por ejemplo, 90 o 180 días) y apunta `rulesFile` a tu archivo YAML local.
- **Perfiles de revisión por etapas**: Usa `onlyRules` o `disabledRules` para ejecutar comprobaciones obligatorias de afirmaciones/citas en borradores iniciales y comprobaciones completas antes de la entrega.
- **Solución de problemas**: Los problemas comunes de configuración y validación se cubren en [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Preguntas frecuentes

**¿Por qué el ejemplo de inicio rápido informa reglas `skipped`?**
La regla `PB-005` (ventana de vigencia de datos) se entrega con `maxDays: 0` porque los umbrales varían según el organismo destinatario; permanece omitida hasta configurarse. Las reglas cuyos campos objetivo opcionales faltan también se omiten para evitar falsos positivos.

**¿Puedo pasar directamente un informe en Word o PDF?**
`policy_brief_draft` espera actualmente una entrada estructurada JSON o YAML. Extrae primero las secciones y metadatos del informe a JSON/YAML dentro de DSH e invoca después esta herramienta.

**¿Cómo se asignan las severidades `error` y `warn`?**
`error` se reserva para elementos obligatorios respaldados directamente por el reglamento (afirmaciones centrales, citas y fechas de corte válidas), mientras `warn` señala mejoras de integridad y coherencia (emparejamiento de evidencia, responsables, campos de encabezado e índices únicos).

## Ecosistema e interoperabilidad

`dsh-policy-brief-draft` forma parte de la familia de complementos DeepSeek Harness de PerryLink y se combina naturalmente con `dsh-gongwen-flow-check`, `dsh-gongwen-word-check` y `dsh-evidence-check`. Explora los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Clona el repositorio y ejecuta el conjunto completo de compilación y verificación (verificación de tipos, pruebas unitarias, controles de citas, sincronización de README, verificación autocontenida y control de deriva del archivo lock):

```bash
pnpm install
pnpm run build
pnpm run check
```

El historial de versiones se mantiene en [CHANGELOG.md](CHANGELOG.md). Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
