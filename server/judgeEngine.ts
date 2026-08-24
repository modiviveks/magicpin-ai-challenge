import { CategoryContext, MerchantContext, CustomerContext, TriggerContext, ComposedAction, JudgeScoreResult } from '../src/types';

export class JudgeEngine {
  /**
   * Score an action using the 5-dimension rubric from challenge-brief.md & judge_simulator.py
   */
  scoreAction(
    action: ComposedAction,
    category?: CategoryContext | null,
    merchant?: MerchantContext | null,
    trigger?: TriggerContext | null,
    customer?: CustomerContext | null
  ): JudgeScoreResult {
    const body = action.body || '';
    const bodyLower = body.toLowerCase();
    let penalties = 0;
    const penaltyReasons: string[] = [];

    // 1. SPECIFICITY SCORING (0-10)
    let specificity = 5;
    const specificityReasons: string[] = [];

    // Count verifiable numbers/metrics
    const numbers = (body.match(/\d+(\.\d+)?%?/g) || []);
    if (numbers.length >= 2) {
      specificity += 3;
      specificityReasons.push(`Contains specific numerical data (${numbers.slice(0, 3).join(', ')})`);
    } else if (numbers.length === 1) {
      specificity += 1;
      specificityReasons.push(`Contains single metric (${numbers[0]})`);
    }

    // Source citations
    if (bodyLower.includes('jida') || bodyLower.includes('oct 2026') || bodyLower.includes('circular') || bodyLower.includes('trial') || bodyLower.includes('p.14')) {
      specificity += 2;
      specificityReasons.push('Anchored with authentic research/compliance citation');
    }

    // Price point formatting (@ ₹XX)
    if (body.includes('₹') || bodyLower.includes('rs.')) {
      specificity += 1;
      specificityReasons.push('Category-appropriate service+price structure');
    }

    specificity = Math.min(10, Math.max(1, specificity));

    // 2. CATEGORY FIT SCORING (0-10)
    let categoryFit = 7;
    const categoryReasons: string[] = [];

    if (category) {
      const isDentist = category.slug === 'dentists';
      if (isDentist) {
        if (body.includes('Dr.') || bodyLower.includes('doc')) {
          categoryFit += 1;
          categoryReasons.push('Honors clinical peer salutation (Dr. prefix)');
        }
        if (bodyLower.includes('recall') || bodyLower.includes('fluoride') || bodyLower.includes('caries') || bodyLower.includes('cleaning')) {
          categoryFit += 2;
          categoryReasons.push('Uses precise clinical terminology appropriate for dental peers');
        }
      }

      // Check taboos
      const tabooList = category.voice?.vocab_taboo || ['guaranteed', '100% safe', 'completely cure'];
      for (const taboo of tabooList) {
        if (bodyLower.includes(taboo.toLowerCase())) {
          penalties += 2;
          penaltyReasons.push(`Used forbidden category taboo term: "${taboo}"`);
          categoryFit -= 3;
        }
      }
    }
    categoryFit = Math.min(10, Math.max(1, categoryFit));

    // 3. MERCHANT FIT SCORING (0-10)
    let merchantFit = 6;
    const merchantReasons: string[] = [];

    if (merchant) {
      const ownerName = merchant.identity?.owner_first_name?.toLowerCase();
      const bizName = merchant.identity?.name?.toLowerCase();
      const locality = merchant.identity?.locality?.toLowerCase();

      if (ownerName && bodyLower.includes(ownerName)) {
        merchantFit += 2;
        merchantReasons.push(`Personalized to owner (${merchant.identity.owner_first_name})`);
      } else if (bizName && bodyLower.includes(bizName)) {
        merchantFit += 1;
        merchantReasons.push(`Personalized to business name (${merchant.identity.name})`);
      }

      if (locality && bodyLower.includes(locality)) {
        merchantFit += 1;
        merchantReasons.push(`Locality-grounded in ${merchant.identity.locality}`);
      }

      // Language check
      if (merchant.identity.languages?.includes('hi') && (bodyLower.includes('aap') || bodyLower.includes('kya') || bodyLower.includes('hai'))) {
        merchantFit += 1;
        merchantReasons.push('Natural Hindi-English code mix honoring merchant preference');
      }
    }
    merchantFit = Math.min(10, Math.max(1, merchantFit));

    // 4. DECISION QUALITY / TRIGGER RELEVANCE (0-10)
    let decisionQuality = 7;
    const decisionReasons: string[] = [];

    if (trigger) {
      const kind = trigger.kind;
      if (kind === 'research_digest' && (bodyLower.includes('jida') || bodyLower.includes('research') || bodyLower.includes('trial'))) {
        decisionQuality += 2;
        decisionReasons.push('Directly communicates value of new external research digest');
      } else if (kind === 'perf_dip' && (bodyLower.includes('dip') || bodyLower.includes('drop') || bodyLower.includes('recapture'))) {
        decisionQuality += 2;
        decisionReasons.push('Directly addresses recent 7-day metric drop with actionable fix');
      } else if (kind === 'perf_spike' && (bodyLower.includes('spike') || bodyLower.includes('momentum') || bodyLower.includes('views'))) {
        decisionQuality += 2;
        decisionReasons.push('Leverages high-traffic momentum to prompt offer spotlight');
      } else if (kind === 'recall_due' && (bodyLower.includes('recall') || bodyLower.includes('months since'))) {
        decisionQuality += 2;
        decisionReasons.push('Explicitly activates 6-month recall window');
      } else {
        decisionReasons.push('Relevant trigger contextualization');
      }
    }
    decisionQuality = Math.min(10, Math.max(1, decisionQuality));

    // 5. ENGAGEMENT COMPULSION (0-10)
    let engagement = 6;
    const engagementReasons: string[] = [];

    if (action.cta && action.cta !== 'none') {
      engagement += 2;
      engagementReasons.push(`Low-friction CTA (${action.cta})`);
    }

    if (bodyLower.includes('want me to') || bodyLower.includes('shall we') || bodyLower.includes('reply 1') || bodyLower.includes('reply yes') || bodyLower.includes('reply confirm')) {
      engagement += 2;
      engagementReasons.push('Clear effort externalization — bot does the work');
    }

    engagement = Math.min(10, Math.max(1, engagement));

    // Check penalty for raw external URLs (Meta policy prohibition in cold sends)
    if (/https?:\/\//i.test(body)) {
      penalties += 3;
      penaltyReasons.push('Raw URL in body text (-3 Meta policy violation)');
    }

    const total = Math.max(0, specificity + categoryFit + merchantFit + decisionQuality + engagement - penalties);

    return {
      specificity,
      specificity_reason: specificityReasons.join('; ') || 'Standard specificity level',
      category_fit: categoryFit,
      category_fit_reason: categoryReasons.join('; ') || 'Follows vertical conventions',
      merchant_fit: merchantFit,
      merchant_fit_reason: merchantReasons.join('; ') || 'Standard personalization',
      decision_quality: decisionQuality,
      decision_quality_reason: decisionReasons.join('; ') || 'Directly aligned to trigger event',
      engagement_compulsion: engagement,
      engagement_reason: engagementReasons.join('; ') || 'Actionable conversational prompt',
      penalties,
      penalty_reasons: penaltyReasons,
      hint: total >= 40 ? 'High-caliber composition meeting enterprise benchmark.' : 'Increase specific verifiable numbers and source citations.',
      total,
      timestamp: new Date().toISOString(),
      composed_action: action
    };
  }
}

export const judgeEngine = new JudgeEngine();
