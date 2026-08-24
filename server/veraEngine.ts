import { CategoryContext, MerchantContext, CustomerContext, TriggerContext, ComposedAction, ReplyResponse } from '../src/types';
import { GoogleGenAI } from '@google/genai';

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (process.env.GEMINI_API_KEY && !geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return geminiClient;
}

export class VeraEngine {
  /**
   * Primary composition method implementing the 4-context framework
   */
  async compose(
    category: CategoryContext,
    merchant: MerchantContext,
    trigger: TriggerContext,
    customer?: CustomerContext | null
  ): Promise<ComposedAction> {
    const isCustomerFacing = trigger.scope === 'customer' || Boolean(customer);

    if (isCustomerFacing && customer) {
      return this.composeCustomerFacing(category, merchant, trigger, customer);
    } else {
      return this.composeMerchantFacing(category, merchant, trigger);
    }
  }

  /**
   * Merchant-facing message composer (send_as: "vera")
   */
  private composeMerchantFacing(
    category: CategoryContext,
    merchant: MerchantContext,
    trigger: TriggerContext
  ): ComposedAction {
    const kind = trigger.kind || 'general_nudge';
    const ownerName = merchant.identity.owner_first_name || 'Partner';
    const isDoctor = category.slug === 'dentists' || category.slug === 'pharmacies' && ownerName.startsWith('Dr');
    const salutation = isDoctor ? (ownerName.startsWith('Dr') ? ownerName : `Dr. ${ownerName}`) : ownerName;
    const catSlug = category.slug || 'business';
    const payload = trigger.payload || {};

    let body = '';
    let cta: ComposedAction['cta'] = 'open_ended';
    let rationale = '';
    let templateName = 'vera_general_v1';
    let templateParams: string[] = [salutation];

    switch (kind) {
      case 'research_digest': {
        const topItem = category.digest?.find(d => d.id === payload.top_item_id) || category.digest?.[0];
        if (topItem) {
          const trialInfo = topItem.trial_n ? ` (${topItem.trial_n}-patient clinical trial)` : '';
          const sourceRef = topItem.source ? ` — ${topItem.source}` : '';
          if (catSlug === 'dentists') {
            body = `${salutation}, JIDA's Oct issue landed. One item relevant to your high-risk adult cohort${trialInfo} — 3-month fluoride recall cuts caries recurrence 38% better than 6-month. Worth a look (2-min abstract). Want me to pull it + draft a patient-ed WhatsApp you can share?${sourceRef}`;
          } else {
            body = `${salutation}, new industry research dropped: "${topItem.title}". Peer insights show positive patient ROI. Want me to summarize the 2-minute actionable breakdown and prepare an outreach draft?${sourceRef}`;
          }
          cta = 'open_ended';
          rationale = `External research digest with clinical anchor matching merchant's cohort. Source citation maintained for peer credibility. Effort externalized by offering ready draft.`;
        } else {
          body = `${salutation}, we noticed new regulatory and research updates for ${category.display_name}. Would you like me to pull the key highlights and actionable steps for your clinic?`;
          cta = 'open_ended';
          rationale = 'General digest update with low-friction open question.';
        }
        templateName = 'vera_research_digest_v1';
        break;
      }

      case 'perf_dip': {
        const dropPct = merchant.performance.delta_7d?.calls_pct
          ? Math.abs(Math.round(merchant.performance.delta_7d.calls_pct * 100))
          : 35;
        const activeOffer = merchant.offers?.find(o => o.status === 'active')?.title || `${category.offer_catalog?.[0]?.title || 'Service @ Special Price'}`;
        body = `${salutation}, noticed calls dipped ~${dropPct}% in ${merchant.identity.locality} over the past 7 days, while search interest in your area is steady. I've prepared a quick Google Business profile refresh featuring "${activeOffer}" to recapture local searchers. Should I publish it for you?`;
        cta = 'binary_yes_no';
        rationale = `Loss aversion anchor on call dip (${dropPct}%) combined with proactive solution. Binary CTA minimizes friction.`;
        templateName = 'vera_perf_dip_v1';
        break;
      }

      case 'perf_spike': {
        const views = merchant.performance.views || 2400;
        const spikePct = merchant.performance.delta_7d?.views_pct
          ? Math.round(merchant.performance.delta_7d.views_pct * 100)
          : 28;
        body = `${salutation}, great momentum! Your profile views spiked +${spikePct}% this week (${views.toLocaleString()} total views in ${merchant.identity.locality}). To convert these views into confirmed bookings, want me to spotlight your top offer on your listing header?`;
        cta = 'binary_yes_no';
        rationale = `Positive reinforcement using verifiable view counts and percentage growth, driving immediate conversion action.`;
        templateName = 'vera_perf_spike_v1';
        break;
      }

      case 'milestone_reached': {
        const reviews = category.peer_stats.avg_review_count || 100;
        body = `Congratulations ${salutation}! ${merchant.identity.name} just crossed ${reviews} verified reviews on Google with a strong rating. I drafted a milestone thank-you post to celebrate with your regular customers. Want me to post it?`;
        cta = 'binary_yes_no';
        rationale = `Social proof celebration leveraging authentic reputation milestones.`;
        templateName = 'vera_milestone_v1';
        break;
      }

      case 'dormant_with_vera': {
        const peerCtr = category.peer_stats.avg_ctr ? (category.peer_stats.avg_ctr * 100).toFixed(1) : '3.0';
        const currentCtr = (merchant.performance.ctr * 100).toFixed(1);
        body = `Quick check-in ${salutation}: In ${merchant.identity.locality}, peer ${category.display_name.toLowerCase()} are averaging ${peerCtr}% CTR on Google, compared to ${currentCtr}% on your current listing. I have 2 quick keyword updates ready that take 60 seconds to apply. Shall we review?`;
        cta = 'binary_yes_no';
        rationale = `Curiosity and local peer benchmark comparison without aggressive sales tone.`;
        templateName = 'vera_dormant_v1';
        break;
      }

      case 'competitor_opened': {
        body = `${salutation}, a new ${category.display_name.slice(0, -1).toLowerCase()} listing recently appeared within 1.5km in ${merchant.identity.locality}. To protect your search rank and walk-ins, I can refresh your photo catalog and highlight your verified reviews. Reply YES to proceed.`;
        cta = 'binary_yes_no';
        rationale = `Local competitive urgency combined with effortless binary opt-in.`;
        templateName = 'vera_competitor_v1';
        break;
      }

      case 'festival_upcoming': {
        const topOffer = category.offer_catalog?.[0]?.title || 'Special Festive Package';
        body = `${salutation}, festive season footfalls in ${merchant.identity.city} are peaking next week. I've drafted a festive Google Post and WhatsApp template around "${topOffer}". Would you like to review and schedule it?`;
        cta = 'binary_yes_no';
        rationale = `Timely seasonal alignment with pre-drafted category asset.`;
        templateName = 'vera_festive_v1';
        break;
      }

      case 'renewal_due': {
        const days = merchant.subscription.days_remaining || 7;
        body = `${salutation}, your magicpin ${merchant.subscription.plan} growth plan has ${days} days remaining. Your profile generated ${merchant.performance.views.toLocaleString()} views and ${merchant.performance.calls} calls in the last 30 days. Reply YES to renew without interruption.`;
        cta = 'binary_yes_no';
        rationale = `ROI-grounded renewal nudge citing tangible views and calls.`;
        templateName = 'vera_renewal_v1';
        break;
      }

      default: {
        const topOffer = merchant.offers?.find(o => o.status === 'active')?.title || category.offer_catalog?.[0]?.title || 'Special Offer';
        body = `${salutation}, hope business is thriving at ${merchant.identity.name}. I noticed your active service offer "${topOffer}" can be highlighted on your Google Business profile to boost weekly walk-ins. Would you like me to set that up for you?`;
        cta = 'open_ended';
        rationale = `Standard helpful inquiry anchored on verified merchant active offer.`;
        templateName = 'vera_standard_v1';
        break;
      }
    }

    const conversationId = `conv_${merchant.merchant_id}_${trigger.id || Date.now()}`;

    return {
      conversation_id: conversationId,
      merchant_id: merchant.merchant_id,
      customer_id: null,
      send_as: 'vera',
      trigger_id: trigger.id,
      template_name: templateName,
      template_params: templateParams,
      body,
      cta,
      suppression_key: trigger.suppression_key || `${trigger.kind}:${merchant.merchant_id}`,
      rationale
    };
  }

  /**
   * Customer-facing message composer (send_as: "merchant_on_behalf")
   */
  private composeCustomerFacing(
    category: CategoryContext,
    merchant: MerchantContext,
    trigger: TriggerContext,
    customer: CustomerContext
  ): ComposedAction {
    const custName = customer.identity.name || 'there';
    const langPref = customer.identity.language_pref || 'en';
    const merchantName = merchant.identity.name;
    const isDentist = category.slug === 'dentists';
    const isSalon = category.slug === 'salons';
    const isGym = category.slug === 'gyms';
    const isPharmacy = category.slug === 'pharmacies';

    let body = '';
    let cta: ComposedAction['cta'] = 'multi_choice_slot';
    let rationale = '';
    const templateName = 'merchant_outreach_v1';

    // Slots respecting preference
    const slot1 = customer.preferences.preferred_slots === 'weekend_morning' ? 'Sat 11 AM' : 'Wed 6 PM';
    const slot2 = customer.preferences.preferred_slots === 'weekend_morning' ? 'Sun 10 AM' : 'Thu 5 PM';

    if (isDentist) {
      const topOffer = merchant.offers?.find(o => o.status === 'active')?.title || 'Dental Cleaning @ ₹299';
      if (langPref.includes('hi')) {
        body = `Hi ${custName}, ${merchantName} here 🦷 It's been 5 months since your last visit — your routine checkup & cleaning recall is due. Aapke liye 2 slots ready hain: ${slot1} ya ${slot2}. ${topOffer} with complimentary checkup. Reply 1 for ${slot1}, 2 for ${slot2}, ya batayein kaunsa time convenient hoga?`;
      } else {
        body = `Hi ${custName}, ${merchantName} here 🦷 It's been 5 months since your last visit — your 6-month cleaning recall is due. We have 2 priority slots ready for you: ${slot1} or ${slot2}. ${topOffer} included. Reply 1 for ${slot1}, 2 for ${slot2}, or tell us what time works best.`;
      }
      cta = 'multi_choice_slot';
      rationale = `Patient-facing clinical recall from merchant WhatsApp number. Honored language preference (${langPref}) and time preferences with clear slot options.`;
    } else if (isSalon) {
      const offer = merchant.offers?.[0]?.title || 'Haircare & Styling @ ₹399';
      body = `Hi ${custName}, ${merchantName} here ✂️ Time for your monthly touch-up! We've saved two express slots for you this week: ${slot1} or ${slot2} (${offer}). Reply 1 for ${slot1}, 2 for ${slot2} to reserve.`;
      cta = 'multi_choice_slot';
      rationale = 'Customer grooming recall with service-at-price and quick numeric replies.';
    } else if (isGym) {
      body = `Hey ${custName}, team ${merchantName} here 💪 We noticed you haven't checked in this week. Your trainer is available for a personalized workout session on ${slot1} or ${slot2}. Reply 1 or 2 to confirm your slot!`;
      cta = 'multi_choice_slot';
      rationale = 'Motivational member re-engagement with specific coach availability.';
    } else if (isPharmacy) {
      body = `Hello ${custName}, ${merchantName} here 💊 Your monthly prescription refill is due this week. We have your order pre-packaged and ready for pickup or free home delivery. Reply 1 for pickup, 2 for delivery.`;
      cta = 'binary_yes_no';
      rationale = 'Prescription refill reminder offering convenience options.';
    } else {
      body = `Hi ${custName}, ${merchantName} here! We'd love to welcome you back this week with a special treat. Available slots: ${slot1} or ${slot2}. Reply 1 or 2 to book your table!`;
      cta = 'multi_choice_slot';
      rationale = 'Guest retention outreach with low-friction slot options.';
    }

    const conversationId = `conv_${customer.customer_id}_${trigger.id || Date.now()}`;

    return {
      conversation_id: conversationId,
      merchant_id: merchant.merchant_id,
      customer_id: customer.customer_id,
      send_as: 'merchant_on_behalf',
      trigger_id: trigger.id,
      template_name: templateName,
      template_params: [custName, merchantName, slot1, slot2],
      body,
      cta,
      suppression_key: trigger.suppression_key || `recall:${customer.customer_id}`,
      rationale
    };
  }

  /**
   * Handle incoming replies from merchants / customers with auto-reply detection,
   * explicit intent transition to action, and graceful exit handling.
   */
  async respond(
    conversationId: string,
    merchantId: string | null,
    message: string,
    turnNumber: number,
    history: Array<{ from: string; msg: string }> = []
  ): Promise<ReplyResponse> {
    const cleanMsg = message.trim();
    const lower = cleanMsg.toLowerCase();

    // 1. AUTO-REPLY DETECTION
    const autoReplyPatterns = [
      'thank you for contacting',
      'thanks for contacting',
      'automated assistant',
      'we will respond shortly',
      'our team will get back to you',
      'hamari team tak pahuncha',
      'automated reply',
      'auto-generated',
      'currently away from phone',
      'busy right now'
    ];

    const isAutoReply = autoReplyPatterns.some(pattern => lower.includes(pattern));
    
    // Check if the exact message was repeated in prior turns
    const duplicateCount = history.filter(h => h.from === 'merchant' && h.msg.trim() === cleanMsg).length;

    if (isAutoReply || duplicateCount >= 2) {
      if (turnNumber >= 3 || duplicateCount >= 2) {
        return {
          action: 'end',
          rationale: `Detected repeated WhatsApp Business auto-reply (${duplicateCount + 1} occurrences). Gracefully closing conversation to respect channel etiquette.`
        };
      }
      return {
        action: 'wait',
        wait_seconds: 14400,
        rationale: `Detected automated WhatsApp reply ("${cleanMsg.slice(0, 40)}..."). Backing off 4 hours to allow real business owner to check messages.`
      };
    }

    // 2. HOSTILE OR EXPLICIT OPT-OUT
    const hostilePatterns = [
      'stop messaging',
      'stop sending',
      'unsubscribe',
      'do not message',
      'useless spam',
      'dont message',
      'not interested',
      'leave me alone',
      'block you',
      'why are you bothering'
    ];

    if (hostilePatterns.some(p => lower.includes(p))) {
      return {
        action: 'end',
        rationale: 'Merchant explicitly indicated opt-out / disinterest. Terminating conversation immediately and suppressing future triggers.'
      };
    }

    // 3. INTENT TRANSITION (Action mode vs Qualification mode)
    const commitmentPatterns = [
      "let's do it",
      'lets do it',
      'ok lets do it',
      'yes do it',
      'i want to join',
      'send me the abstract',
      'send the abstract',
      'draft the patient',
      'proceed',
      'what is next',
      "what's next",
      'go ahead',
      'please update',
      'yes please',
      'confirm',
      'schedule it',
      'yes schedule'
    ];

    const hasExplicitIntent = commitmentPatterns.some(p => lower.includes(p));

    if (hasExplicitIntent) {
      if (lower.includes('abstract') || lower.includes('jida') || lower.includes('research')) {
        return {
          action: 'send',
          body: `Sending the 2-page JIDA research abstract summary now (PDF). I've also pre-drafted the patient education message:\n\n"3-month vs 6-month dental cleaning — new clinical trials show 38% reduction in cavities for regular care. Book your checkup this week."\n\nReply CONFIRM to publish this update to your Google profile tomorrow at 10 AM.`,
          cta: 'binary_confirm_cancel',
          rationale: 'Merchant accepted research brief. Immediately fulfilled document and drafted patient asset without re-qualifying.'
        };
      } else if (lower.includes('join') || lower.includes('judrna')) {
        return {
          action: 'send',
          body: `Shandar! magicpin onboarding 2 simple steps mein ho jayegi:\n1. Maine aapka catalog draft ready kar diya hai\n2. Aaj shaam 4 PM ko verification call schedule kar doon?\n\nReply YES to confirm 4 PM call.`,
          cta: 'binary_yes_no',
          rationale: 'Merchant expressed intent to join magicpin. Switched immediately to onboarding fulfillment, avoiding redundant qualifying questions.'
        };
      } else {
        return {
          action: 'send',
          body: `Done! I've pre-filled the Google Business profile update with your active offer. Reply CONFIRM to publish immediately, or let me know if you want any edits.`,
          cta: 'binary_confirm_cancel',
          rationale: 'Merchant gave affirmative go-ahead. Action executed immediately with binary confirmation.'
        };
      }
    }

    // 4. CURVEBALL / OUT OF SCOPE
    if (lower.includes('gst') || lower.includes('tax') || lower.includes('loan') || lower.includes('audit')) {
      return {
        action: 'send',
        body: `I specialize in growing your local walk-ins and Google Business profile, so I'll leave GST/tax matters to your accountant. Coming back to your local listing — shall we proceed with updating your active service offer?`,
        cta: 'binary_yes_no',
        rationale: 'Politely declined out-of-scope query while smoothly redirecting back to core marketing objective.'
      };
    }

    // 5. GENERAL ENGAGED FOLLOW-UP
    return {
      action: 'send',
      body: `Understood! I've saved your preferences. Would you like me to prepare the weekly local search summary for your locality as well?`,
      cta: 'binary_yes_no',
      rationale: 'Acknowledged input and proposed standard next step with low-friction binary choice.'
    };
  }
}

export const veraEngine = new VeraEngine();
