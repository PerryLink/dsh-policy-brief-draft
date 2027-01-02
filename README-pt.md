# dsh-policy-brief-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,214** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-policy-brief-draft); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-policy-brief-draft` é um plugin de verificação estrutural offline para DeepSeek Harness (DSH) voltado a rascunhos de notas de política. Fundamentado no *Regulamento sobre Tratamento de Documentos Oficiais de Órgãos do Partido e do Governo* (Zhongbanfa [2012] n.º 14), valida materiais estruturados em JSON/YAML por meio de 8 regras cobrindo afirmações centrais, evidências de apoio, citações de fontes, datas de corte de dados, responsáveis pela implementação e metadados do cabeçalho.

> **Aviso de normas e limites**: As regras integradas são mapeadas literalmente a partir do texto completo do *Regulamento sobre Tratamento de Documentos Oficiais de Órgãos do Partido e do Governo* (Zhongbanfa [2012] n.º 14), com 3 regras `error`, 4 `warn` e 1 `info`. O plugin inspeciona apenas o material estruturado fornecido e não consegue verificar a autenticidade das citações nem a confiabilidade dos dados. A regra de atualização `PB-005` vem com `maxDays: 0` (omitida por padrão) para que cada organização configure sua própria janela de reporte. Os resultados servem como pré-checagem editorial e não substituem revisão formal nem aprovação de política.

![dsh-policy-brief-draft tool card screenshot](docs/assets/dsh-policy-brief-draft-tool-card-2026-12-13.png)

## Início rápido

1. Instale e habilite o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-policy-brief-draft
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PB-001-unsafe.json`)*


2. Peça ao assistente para executar o exemplo incluído (`samples/quickstart/input/PB-001-unsafe.json`) ou execute o script de verificação local a partir da raiz do repositório:

```bash
node samples/quickstart/run.mjs
```

O exemplo produz `1 issue(s) — error 1, warn 0, info 0` com `skipped: 2`.

![Quickstart verification output](docs/assets/quickstart.png)

## Principais recursos

- **Completude de afirmação e evidência (`PB-001`, `PB-002`)**: Garante que cada seção apresente uma afirmação central e sinaliza afirmações sem evidência de apoio.
- **Verificações de citação e atualidade dos dados (`PB-003`, `PB-004`, `PB-005`)**: Verifica se as evidências citam uma fonte, valida datas de corte analisáveis não posteriores à data da verificação e oferece suporte a uma janela opcional `maxDays`.
- **Metadados de envio e integridade estrutural (`PB-006`, `PB-007`, `PB-008`)**: Verifica se as recomendações nomeiam o órgão executor, os cabeçalhos declaram `title` e `recipient`, e os índices de tópicos são únicos.
- **Relatório por severidade com transparência de omissões**: Separa achados `error`, `warn` e `info`, relatando explicitamente regras omitidas e seus motivos.

## Como funciona

O plugin lê um arquivo JSON/YAML de nota de política especificado pelo usuário (ou um objeto `material` inline) em modo offline somente leitura, carrega o pacote de regras YAML embutido ou personalizado, avalia as 8 regras de forma determinística e retorna uma lista estruturada de problemas, divisão por severidade e resumo de omissões ao cartão de ferramenta e sessão do DSH.

![dsh-policy-brief-draft workflow diagram](docs/assets/dsh-policy-brief-draft-flow-v5-light.svg)

## Comandos, ferramentas e UI

O plugin registra 1 ferramenta somente leitura no DeepSeek Harness e exibe achados estruturados no cartão do chat:

| Ferramenta | Entrada obrigatória | Resumo de saída |
|---|---|---|
| `policy_brief_draft` | `file` (caminho JSON/YAML local) ou `material` (objeto estruturado) | `issueCount`, contagem por severidade (`error` / `warn` / `info`), detalhes de problemas e lista `skipped` |

Consulte [docs/configuration.md](docs/configuration.md) para definições completas de parâmetros e o catálogo de regras.

## Configuração

O plugin funciona imediatamente com 7 regras centrais ativas. Para habilitar a janela de atualidade dos dados (`PB-005`) ou personalizar regras ativas, configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms) no nó do plugin:

```yaml
dsh-policy-brief-draft:
  rulesFile: ./custom-policy-brief-rules.yaml
  onlyRules:
    - PB-001
    - PB-003
    - PB-004
    - PB-005
```

Todas as opções de configuração, padrões de regras e exemplos YAML personalizados estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Totalmente offline e somente leitura**: Declara `network: false`, `writes: []` e `external: []` — sem requisições de saída, chamadas de API externas ou gravação em arquivos.
- **Acesso limitado a arquivos**: Lê apenas o arquivo passado explicitamente via `file` e qualquer `rulesFile` configurado.
- **Sem verificação de fatos**: Verifica apenas completude estrutural, validade de datas e unicidade de numeração; não valida a exatidão factual das fontes ou estatísticas citadas.
- **Relato de segurança**: Consulte [SECURITY.md](SECURITY.md) para diretrizes de divulgação de vulnerabilidades.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Plataformas**: Windows, macOS, Linux (ESM puro, zero dependências de runtime)

## Extensões e uso avançado

- **Pacotes de regras por organização**: Copie `rules/policy-brief-draft.yaml`, defina `maxDays` em `PB-005` (ex.: 90 ou 180 dias) e aponte `rulesFile` para seu YAML local.
- **Perfis de revisão em etapas**: Use `onlyRules` ou `disabledRules` para checagens obrigatórias de afirmações/citações nos rascunhos iniciais e checagens completas antes da entrega.
- **Solução de problemas**: Problemas comuns de configuração e validação estão em [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Perguntas frequentes

**Por que o exemplo de início rápido reporta regras `skipped`?**
A regra `PB-005` (janela de atualidade de dados) vem com `maxDays: 0` porque os limites variam conforme o órgão destinatário; ela permanece omitida até ser configurada. Regras cujos campos opcionais estão ausentes também são omitidas para evitar falsos positivos.

**Posso passar um arquivo Word ou PDF diretamente?**
`policy_brief_draft` espera atualmente entrada estruturada JSON ou YAML. Extraia primeiro as seções e metadados para JSON/YAML dentro do DSH e depois invoque esta ferramenta.

**Como as severidades `error` e `warn` são atribuídas?**
`error` é reservado a elementos obrigatórios apoiados diretamente pelo regulamento (afirmações centrais, citações e datas de corte válidas), enquanto `warn` aponta melhorias de completude e consistência (pareamento de evidências, responsáveis, campos de cabeçalho e índices únicos).

## Ecossistema e interoperabilidade

`dsh-policy-brief-draft` faz parte da família de plugins DeepSeek Harness de PerryLink e combina naturalmente com `dsh-gongwen-flow-check`, `dsh-gongwen-word-check` e `dsh-evidence-check`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Clone o repositório e execute a suíte completa de build e verificação (checagem de tipos, testes unitários, verificação de citações, sincronização de README, verificação autocontida e checagem de lockfile):

```bash
pnpm install
pnpm run build
pnpm run check
```

O histórico de versões fica em [CHANGELOG.md](CHANGELOG.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
