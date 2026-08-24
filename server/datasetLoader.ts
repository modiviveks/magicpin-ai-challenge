import fs from 'fs';
import path from 'path';
import { CategoryContext, MerchantContext, CustomerContext, TriggerContext } from '../src/types';

export interface DatasetBundle {
  categories: Record<string, CategoryContext>;
  merchants: Record<string, MerchantContext>;
  customers: Record<string, CustomerContext>;
  triggers: Record<string, TriggerContext>;
}

const LOCALITIES: Record<string, string[]> = {
  "Delhi": ["Lajpat Nagar", "Saket", "Karol Bagh", "Pitampura", "Dwarka", "Rohini", "Greater Kailash", "Vasant Kunj", "Connaught Place", "Hauz Khas"],
  "Mumbai": ["Andheri West", "Bandra", "Borivali", "Powai", "Lower Parel", "Goregaon", "Thane", "Vile Parle", "Juhu", "Worli"],
  "Bangalore": ["HSR Layout", "Indiranagar", "Whitefield", "Koramangala", "JP Nagar", "Marathahalli", "Bellandur", "Jayanagar", "BTM Layout", "Sarjapur"],
  "Hyderabad": ["Kapra", "Kondapur", "Madhapur", "Banjara Hills", "Jubilee Hills", "Kukatpally", "Gachibowli", "Begumpet", "Secunderabad", "LB Nagar"],
  "Chennai": ["Mylapore", "Adyar", "Velachery", "T Nagar", "Anna Nagar", "Tambaram", "OMR", "Nungambakkam", "Porur", "Besant Nagar"],
  "Pune": ["Aundh", "Baner", "Hadapsar", "Kothrud", "Wakad", "Hinjewadi", "Viman Nagar", "Kharadi", "Pimpri", "Magarpatta"],
  "Chandigarh": ["Sector 17", "Sector 22", "Sector 35", "Mohali", "Panchkula", "Sector 9", "Sector 11", "Manimajra", "Sector 8", "Sector 26"],
  "Jaipur": ["Malviya Nagar", "Vaishali Nagar", "Mansarovar", "Tonk Road", "C-Scheme", "Raja Park", "Civil Lines", "Jhotwara", "Bani Park", "Sodala"],
  "Lucknow": ["Gomti Nagar", "Hazratganj", "Indira Nagar", "Aliganj", "Aminabad", "Vibhuti Khand", "Mahanagar", "Aashiana", "Alambagh", "Janakipuram"],
  "Ahmedabad": ["Satellite", "Bodakdev", "Vastrapur", "Maninagar", "Naranpura", "Bopal", "SG Highway", "Navrangpura", "Thaltej", "Chandkheda"],
};

const NAME_BANKS: Record<string, Array<[string, string]>> = {
  "dentists": [
    ["Dr. Asha", "Asha Dental Care"],
    ["Dr. Vikram", "Smile Crafters"],
    ["Dr. Neha", "Pearl Dental Studio"],
    ["Dr. Rajan", "City Dental Clinic"],
    ["Dr. Priya", "Family Dental Centre"],
    ["Dr. Sameer", "Bright Smile Dental"],
    ["Dr. Tara", "Crown Dental"],
    ["Dr. Karthik", "Apex Dental Care"],
  ],
  "salons": [
    ["Renu", "Beauty Lounge by Renu"],
    ["Karim", "Karim's Salon"],
    ["Anita", "Anita's Beauty Studio"],
    ["Salim", "Studio Cuts"],
    ["Manish", "Aesthetic Hair Studio"],
    ["Geeta", "Glow Up Salon"],
    ["Paras", "Paras Hair & Beauty"],
    ["Sushma", "The Beauty Bar"],
  ],
  "restaurants": [
    ["Suresh", "Madras Express"],
    ["Anand", "Chai Point Cafe"],
    ["Karim", "Kabab Junction"],
    ["Sandeep", "Tandoor Treats"],
    ["Ravi", "Veg Bowl"],
    ["Imran", "Biryani House"],
    ["Mukesh", "Pizza Spot"],
    ["Lalit", "Family Diner"],
  ],
  "gyms": [
    ["Karan", "Iron Forge Fitness"],
    ["Sneha", "Pulse Studio"],
    ["Akash", "Fit Republic"],
    ["Roshni", "Active Life Gym"],
    ["Vivek", "Strength Co."],
    ["Manisha", "Vyayam Yoga"],
    ["Deepak", "Body Mechanics"],
    ["Pooja", "Bend & Burn"],
  ],
  "pharmacies": [
    ["Anil", "Healthwell Pharmacy"],
    ["Rajesh", "MedPlus Express"],
    ["Sunita", "Reliable Medicos"],
    ["Vinod", "Family Health Pharmacy"],
    ["Bharti", "Wellness Cart"],
    ["Sanjay", "TrueCare Medicos"],
    ["Mohit", "QuickRx Pharmacy"],
    ["Komal", "Daily Care Medicos"],
  ],
};

export function loadInitialDataset(): DatasetBundle {
  const datasetDir = path.join(process.cwd(), 'dataset');
  const bundle: DatasetBundle = {
    categories: {},
    merchants: {},
    customers: {},
    triggers: {}
  };

  try {
    // 1. Load categories
    const catDir = path.join(datasetDir, 'categories');
    if (fs.existsSync(catDir)) {
      const files = fs.readdirSync(catDir);
      for (const file of files) {
        if (file.endsWith('.json')) {
          const raw = fs.readFileSync(path.join(catDir, file), 'utf-8');
          const cat = JSON.parse(raw);
          bundle.categories[cat.slug || file.replace('.json', '')] = cat;
        }
      }
    }

    // 2. Load merchants seed
    const merchantsSeedPath = path.join(datasetDir, 'merchants_seed.json');
    let mSeeds: MerchantContext[] = [];
    if (fs.existsSync(merchantsSeedPath)) {
      const raw = fs.readFileSync(merchantsSeedPath, 'utf-8');
      const data = JSON.parse(raw);
      mSeeds = data.merchants || [];
      for (const m of mSeeds) {
        bundle.merchants[m.merchant_id] = m;
      }
    }

    // 3. Load customers seed
    const custSeedPath = path.join(datasetDir, 'customers_seed.json');
    let cSeeds: CustomerContext[] = [];
    if (fs.existsSync(custSeedPath)) {
      const raw = fs.readFileSync(custSeedPath, 'utf-8');
      const data = JSON.parse(raw);
      cSeeds = data.customers || [];
      for (const c of cSeeds) {
        bundle.customers[c.customer_id] = c;
      }
    }

    // 4. Load triggers seed
    const trgSeedPath = path.join(datasetDir, 'triggers_seed.json');
    let tSeeds: TriggerContext[] = [];
    if (fs.existsSync(trgSeedPath)) {
      const raw = fs.readFileSync(trgSeedPath, 'utf-8');
      const data = JSON.parse(raw);
      tSeeds = data.triggers || [];
      for (const t of tSeeds) {
        bundle.triggers[t.id] = t;
      }
    }

    // Expand dataset deterministically to reach standard benchmark sizes
    expandMerchants(bundle, mSeeds);
    expandCustomers(bundle, cSeeds);
    expandTriggers(bundle, tSeeds);

  } catch (err) {
    console.error('Error loading dataset:', err);
  }

  return bundle;
}

function pseudoRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const rng = pseudoRandom(20260426);

function expandMerchants(bundle: DatasetBundle, seeds: MerchantContext[]) {
  const byCat: Record<string, MerchantContext[]> = {};
  for (const m of Object.values(bundle.merchants)) {
    if (!byCat[m.category_slug]) byCat[m.category_slug] = [];
    byCat[m.category_slug].push(m);
  }

  let nextIdx = Object.keys(bundle.merchants).length + 1;
  const cities = Object.keys(LOCALITIES);

  for (const [catSlug, bank] of Object.entries(NAME_BANKS)) {
    const existing = byCat[catSlug]?.length || 0;
    const need = 10 - existing;

    for (let i = 0; i < need; i++) {
      const [ownerFirst, bizName] = bank[i % bank.length];
      const city = cities[Math.floor(rng() * cities.length)];
      const locList = LOCALITIES[city];
      const locality = locList[Math.floor(rng() * locList.length)];
      const mid = `m_${String(nextIdx).padStart(3, '0')}_${ownerFirst.toLowerCase().replace(/[^a-z0-9]/g, '')}_${catSlug.slice(0, -1)}_${city.toLowerCase()}`;
      
      const views = Math.floor(400 + rng() * 5600);
      const calls = Math.floor(2 + rng() * Math.max(3, views / 80));
      const ctr = Number((0.015 + rng() * 0.045).toFixed(3));
      const verified = rng() > 0.25;
      const subStatus = rng() > 0.3 ? 'active' : (rng() > 0.5 ? 'trial' : 'expired');

      const offers = bundle.categories[catSlug]?.offer_catalog?.slice(0, 2).map((off, idx) => ({
        id: `o_${nextIdx}_${idx + 1}`,
        title: off.title,
        status: (idx === 0 ? 'active' : 'expired') as 'active' | 'expired'
      })) || [];

      const m: MerchantContext = {
        merchant_id: mid,
        category_slug: catSlug,
        identity: {
          name: bizName,
          city,
          locality,
          place_id: `ChIJ_${locality.toUpperCase().replace(/\s+/g, '_')}_${catSlug.toUpperCase()}_${String(nextIdx).padStart(3, '0')}`,
          verified,
          languages: ['en', 'hi'],
          owner_first_name: ownerFirst,
          established_year: 2010 + Math.floor(rng() * 14),
        },
        subscription: {
          status: subStatus,
          plan: subStatus === 'trial' ? 'Trial' : 'Pro',
          days_remaining: subStatus === 'active' ? Math.floor(10 + rng() * 280) : (subStatus === 'trial' ? Math.floor(1 + rng() * 14) : 0),
          days_since_expiry: subStatus === 'expired' ? Math.floor(5 + rng() * 60) : null
        },
        performance: {
          window_days: 30,
          views,
          calls,
          directions: calls * 2 + Math.floor(rng() * 30),
          ctr,
          leads: Math.floor(rng() * calls),
          delta_7d: {
            views_pct: Number((-0.20 + rng() * 0.40).toFixed(2)),
            calls_pct: Number((-0.20 + rng() * 0.40).toFixed(2))
          }
        },
        offers,
        conversation_history: [],
        customer_aggregate: {
          total_unique_ytd: Math.floor(100 + rng() * 1800),
          lapsed_180d_plus: Math.floor(20 + rng() * 150),
          retention_6mo_pct: Number((0.25 + rng() * 0.35).toFixed(2)),
          high_risk_adult_count: Math.floor(30 + rng() * 120)
        },
        signals: ctr < 0.03 ? ['ctr_below_peer_median', 'stale_posts:18d'] : ['perf_spike_views', 'active_campaign_eligible']
      };

      bundle.merchants[mid] = m;
      nextIdx++;
    }
  }
}

function expandCustomers(bundle: DatasetBundle, seeds: CustomerContext[]) {
  let nextIdx = Object.keys(bundle.customers).length + 1;
  const customerNames = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Ishaan", "Reyansh", "Aryan", "Ananya", "Aadhya", "Saanvi", "Kavya", "Diya", "Ira", "Myra", "Anika", "Riya", "Tara"];
  const merchantIds = Object.keys(bundle.merchants);

  for (const mid of merchantIds) {
    const existing = Object.values(bundle.customers).filter(c => c.merchant_id === mid).length;
    const need = 4 - existing;

    for (let i = 0; i < need; i++) {
      if (Object.keys(bundle.customers).length >= 200) break;
      const name = customerNames[Math.floor(rng() * customerNames.length)];
      const cid = `c_${String(nextIdx).padStart(3, '0')}_${name.toLowerCase()}_for_${mid}`;
      const visits = Math.floor(1 + rng() * 12);
      const states: Array<'new' | 'active' | 'lapsed_soft' | 'lapsed_hard' | 'churned'> = ['new', 'active', 'lapsed_soft', 'lapsed_hard', 'churned'];
      const state = states[Math.floor(rng() * states.length)];

      bundle.customers[cid] = {
        customer_id: cid,
        merchant_id: mid,
        identity: {
          name,
          phone_redacted: "+91-98765-XXXXX",
          language_pref: rng() > 0.4 ? 'hi-en mix' : (rng() > 0.5 ? 'en' : 'hi'),
          age_band: '25-35'
        },
        relationship: {
          first_visit: '2025-08-15',
          last_visit: '2026-03-20',
          visits_total: visits,
          services_received: ['consultation', 'follow_up'],
          lifetime_value: visits * Math.floor(300 + rng() * 1200)
        },
        state,
        preferences: {
          channel: 'whatsapp',
          preferred_slots: rng() > 0.5 ? 'weekday_evening' : 'weekend_morning',
          reminder_opt_in: true
        },
        consent: {
          opted_in_at: '2025-08-15',
          scope: ['recall_reminders', 'appointment_reminders', 'promotional_offers']
        }
      };
      nextIdx++;
    }
  }
}

function expandTriggers(bundle: DatasetBundle, seeds: TriggerContext[]) {
  let nextIdx = Object.keys(bundle.triggers).length + 1;
  const merchantIds = Object.keys(bundle.merchants);
  const triggerKinds = [
    { kind: 'research_digest', source: 'external', scope: 'merchant', urgency: 2 },
    { kind: 'perf_dip', source: 'internal', scope: 'merchant', urgency: 3 },
    { kind: 'perf_spike', source: 'internal', scope: 'merchant', urgency: 1 },
    { kind: 'milestone_reached', source: 'internal', scope: 'merchant', urgency: 1 },
    { kind: 'dormant_with_vera', source: 'internal', scope: 'merchant', urgency: 2 },
    { kind: 'review_theme_emerged', source: 'internal', scope: 'merchant', urgency: 3 },
    { kind: 'competitor_opened', source: 'external', scope: 'merchant', urgency: 2 },
    { kind: 'festival_upcoming', source: 'external', scope: 'merchant', urgency: 1 },
    { kind: 'recall_due', source: 'internal', scope: 'customer', urgency: 3 },
    { kind: 'customer_lapsed_soft', source: 'internal', scope: 'customer', urgency: 3 },
    { kind: 'appointment_tomorrow', source: 'internal', scope: 'customer', urgency: 2 },
  ];

  for (const tk of triggerKinds) {
    for (let count = 0; count < 7; count++) {
      if (Object.keys(bundle.triggers).length >= 100) break;
      const mid = merchantIds[Math.floor(rng() * merchantIds.length)];
      const mCusts = Object.values(bundle.customers).filter(c => c.merchant_id === mid);
      const cust = tk.scope === 'customer' && mCusts.length > 0 ? mCusts[Math.floor(rng() * mCusts.length)] : null;

      const tid = `trg_${String(nextIdx).padStart(3, '0')}_${tk.kind}_${mid.slice(0, 15)}`;
      bundle.triggers[tid] = {
        id: tid,
        scope: tk.scope as 'merchant' | 'customer',
        kind: tk.kind,
        source: tk.source as 'external' | 'internal',
        merchant_id: mid,
        customer_id: cust ? cust.customer_id : null,
        payload: {
          category: bundle.merchants[mid]?.category_slug || 'dentists',
          metric_or_topic: tk.kind,
          detail: `Trigger event for ${tk.kind} on ${bundle.merchants[mid]?.identity.name}`
        },
        urgency: tk.urgency,
        suppression_key: `${tk.kind}:${mid}:gen_${nextIdx}`,
        expires_at: '2026-06-30T00:00:00Z'
      };
      nextIdx++;
    }
  }
}
