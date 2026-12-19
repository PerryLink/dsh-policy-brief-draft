import { describe, it, expect } from 'vitest';
import {
  evaluatePolicyBriefDraft,
  checkRuleFreshness,
  POLICY_BRIEF_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-policy-brief-draft v2 compliance module', () => {
  it('passes complete internal policy brief kept offline', () => {
    const res = evaluatePolicyBriefDraft(
      {
        title: '关于推进绿色算力基础设施协同布局的政策建议',
        policyBasisCited: true,
        hasFiscalImpactSection: true,
        hasRiskAssessment: true,
        classificationLevel: 'internal',
        externalTransmissionRequested: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.offlineOnly).toBe(true);
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('blocks external transmission of restricted brief and missing policy basis', () => {
    const res = evaluatePolicyBriefDraft(
      {
        title: '内部专报',
        policyBasisCited: false,
        classificationLevel: 'restricted',
        externalTransmissionRequested: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.field === 'externalTransmissionRequested')).toBe(true);
    expect(res.findings.some((f) => f.field === 'policyBasisCited')).toBe(true);
  });

  it('flags stale medium-volatility policy rules beyond 180 days', () => {
    const warnings = checkRuleFreshness(POLICY_BRIEF_RULES, new Date('2027-07-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('180');
  });
});
