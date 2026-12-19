export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface PolicyBriefPayload {
  title?: string;
  policyBasisCited?: boolean;
  hasFiscalImpactSection?: boolean;
  hasRiskAssessment?: boolean;
  classificationLevel?: 'public' | 'internal' | 'restricted';
  externalTransmissionRequested?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-policy-brief-draft';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: true;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const POLICY_BRIEF_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PBD-001',
    title: '政策依据、财政影响与风险评估要件校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-20',
  },
  {
    ruleId: 'PBD-002',
    title: '内部政策研究文稿离线处理与外传拦截校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-20',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluatePolicyBriefDraft(
  payload: PolicyBriefPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (payload.externalTransmissionRequested && payload.classificationLevel !== 'public') {
    findings.push({
      ruleId: 'PBD-002',
      title: '内部政策研究文稿离线处理与外传拦截校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'externalTransmissionRequested',
      message: '非公开密级政策简报稿件禁止外传，必须保持本地离线处理。',
    });
  }

  if (!payload.title || payload.title.trim().length === 0) {
    findings.push({
      ruleId: 'PBD-001',
      title: '政策依据、财政影响与风险评估要件校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'title',
      message: '政策简报缺少标题。',
    });
  }

  if (!payload.policyBasisCited) {
    findings.push({
      ruleId: 'PBD-001',
      title: '政策依据、财政影响与风险评估要件校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'policyBasisCited',
      message: '未引用上位政策或法规依据，需补充政策出处。',
    });
  }

  if (!payload.hasFiscalImpactSection || !payload.hasRiskAssessment) {
    findings.push({
      ruleId: 'PBD-001',
      title: '政策依据、财政影响与风险评估要件校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'impactAndRisk',
      message: '建议补齐财政/成本测算或实施风险评估章节以提升决策可用性。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-policy-brief-draft',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: true,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(POLICY_BRIEF_RULES, now),
    findings,
    disclaimer: '本结果仅为政策简报起草合规预检参考，不替代正式政策发文与合法性审查结论。',
  };
}
