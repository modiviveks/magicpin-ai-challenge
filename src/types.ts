export type CategorySlug = 'dentists' | 'salons' | 'restaurants' | 'gyms' | 'pharmacies';

export interface CategoryVoice {
  tone: string;
  register?: string;
  code_mix?: string;
  vocab_allowed: string[];
  vocab_taboo: string[];
  salutation_examples?: string[];
  tone_examples?: string[];
}

export interface OfferTemplate {
  id: string;
  title: string;
  value: string | number;
  audience: string;
  type?: string;
}

export interface PeerStats {
  scope?: string;
  avg_rating: number;
  avg_review_count?: number;
  avg_reviews?: number;
  avg_views_30d?: number;
  avg_calls_30d?: number;
  avg_directions_30d?: number;
  avg_ctr: number;
  avg_photos?: number;
  avg_post_freq_days?: number;
  retention_6mo_pct?: number;
}

export interface DigestItem {
  id: string;
  kind: 'research' | 'compliance' | 'cde' | 'trend' | 'tech' | string;
  title: string;
  source: string;
  trial_n?: number;
  patient_segment?: string;
  summary: string;
  actionable?: string;
  date?: string;
  credits?: number;
}

export interface PatientContentItem {
  id: string;
  title: string;
  channel: string;
  length_seconds?: number;
  body: string;
}

export interface CategoryContext {
  slug: CategorySlug | string;
  display_name: string;
  voice: CategoryVoice;
  offer_catalog: OfferTemplate[];
  peer_stats: PeerStats;
  digest: DigestItem[];
  patient_content_library: PatientContentItem[];
  seasonal_beats: Array<{ month_range?: string; note: string }>;
  trend_signals: Array<{ query: string; delta_yoy: number; segment_age?: string; skew?: string }>;
  regulatory_authorities?: string[];
  professional_journals?: string[];
}

export interface MerchantIdentity {
  name: string;
  city: string;
  locality: string;
  place_id?: string;
  verified?: boolean;
  languages: string[];
  owner_first_name?: string;
  established_year?: number;
}

export interface MerchantPerformance {
  window_days: number;
  views: number;
  calls: number;
  directions?: number;
  ctr: number;
  leads?: number;
  delta_7d?: {
    views_pct: number;
    calls_pct: number;
  };
}

export interface MerchantOffer {
  id: string;
  title: string;
  status: 'active' | 'expired' | 'paused';
}

export interface MerchantContext {
  merchant_id: string;
  category_slug: string;
  identity: MerchantIdentity;
  subscription: {
    status: 'active' | 'expired' | 'trial';
    plan: string;
    days_remaining: number;
    days_since_expiry?: number | null;
  };
  performance: MerchantPerformance;
  offers: MerchantOffer[];
  conversation_history: Array<{
    ts: string;
    from: 'vera' | 'merchant' | 'customer';
    body: string;
    engagement?: string;
  }>;
  customer_aggregate: {
    total_unique_ytd?: number;
    lapsed_180d_plus?: number;
    retention_6mo_pct?: number;
    high_risk_adult_count?: number;
  };
  signals: string[];
  review_themes?: string[];
}

export interface CustomerContext {
  customer_id: string;
  merchant_id: string;
  identity: {
    name: string;
    phone_redacted?: string;
    language_pref: string;
    age_band?: string;
  };
  relationship: {
    first_visit?: string;
    last_visit?: string;
    visits_total: number;
    services_received: string[];
    lifetime_value?: number;
  };
  state: 'new' | 'active' | 'lapsed_soft' | 'lapsed_hard' | 'churned';
  preferences: {
    preferred_slots?: string;
    channel: string;
    reminder_opt_in?: boolean;
  };
  consent: {
    opted_in_at: string;
    scope: string[];
  };
}

export interface TriggerContext {
  id: string;
  scope: 'merchant' | 'customer';
  kind: string;
  source: 'external' | 'internal';
  merchant_id: string;
  customer_id?: string | null;
  payload: Record<string, any>;
  urgency: number;
  suppression_key: string;
  expires_at: string;
}

export interface ComposedAction {
  conversation_id: string;
  merchant_id: string;
  customer_id?: string | null;
  send_as: 'vera' | 'merchant_on_behalf';
  trigger_id: string;
  template_name?: string;
  template_params?: string[];
  body: string;
  cta: 'open_ended' | 'binary_yes_no' | 'binary_confirm_cancel' | 'multi_choice_slot' | 'none';
  suppression_key: string;
  rationale: string;
}

export interface ReplyResponse {
  action: 'send' | 'wait' | 'end';
  body?: string;
  cta?: string;
  wait_seconds?: number;
  rationale: string;
}

export interface JudgeScoreResult {
  test_name?: string;
  specificity: number;
  specificity_reason: string;
  category_fit: number;
  category_fit_reason: string;
  merchant_fit: number;
  merchant_fit_reason: string;
  decision_quality: number;
  decision_quality_reason: string;
  engagement_compulsion: number;
  engagement_reason: string;
  penalties: number;
  penalty_reasons: string[];
  hint: string;
  total: number;
  timestamp?: string;
  composed_action?: ComposedAction;
}

export interface ScenarioRunResult {
  scenario: string;
  status: 'passed' | 'failed' | 'running';
  logs: Array<{ type: 'info' | 'success' | 'warn' | 'fail' | 'llm'; text: string }>;
  scores?: JudgeScoreResult[];
  avg_score?: number;
  duration_ms?: number;
}
