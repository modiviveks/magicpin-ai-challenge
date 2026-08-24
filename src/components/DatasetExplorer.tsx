import React, { useState } from 'react';
import { Database, Stethoscope, Scissors, Utensils, Dumbbell, Pill, Building2, Users, Bell, Search, Filter, Sparkles, ChevronRight } from 'lucide-react';
import { CategoryContext, MerchantContext, CustomerContext, TriggerContext } from '../types';

interface DatasetExplorerProps {
  categories: CategoryContext[];
  merchants: MerchantContext[];
  customers: CustomerContext[];
  triggers: TriggerContext[];
}

export const DatasetExplorer: React.FC<DatasetExplorerProps> = ({
  categories,
  merchants,
  customers,
  triggers
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'categories' | 'merchants' | 'customers' | 'triggers'>('categories');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('dentists');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMerchant, setSelectedMerchant] = useState<MerchantContext | null>(merchants[0] || null);

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'dentists': return Stethoscope;
      case 'salons': return Scissors;
      case 'restaurants': return Utensils;
      case 'gyms': return Dumbbell;
      case 'pharmacies': return Pill;
      default: return Building2;
    }
  };

  const selectedCat = categories.find(c => c.slug === selectedCategorySlug) || categories[0];

  const filteredMerchants = merchants.filter(m => {
    const q = searchQuery.toLowerCase();
    return (
      m.identity.name.toLowerCase().includes(q) ||
      m.identity.city.toLowerCase().includes(q) ||
      m.identity.locality.toLowerCase().includes(q) ||
      m.category_slug.toLowerCase().includes(q)
    );
  });

  const filteredCustomers = customers.filter(c => {
    const q = searchQuery.toLowerCase();
    return (
      c.identity.name.toLowerCase().includes(q) ||
      c.customer_id.toLowerCase().includes(q) ||
      c.merchant_id.toLowerCase().includes(q)
    );
  });

  const filteredTriggers = triggers.filter(t => {
    const q = searchQuery.toLowerCase();
    return (
      t.id.toLowerCase().includes(q) ||
      t.kind.toLowerCase().includes(q) ||
      t.merchant_id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Sub Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('categories')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeSubTab === 'categories'
                ? 'bg-rose-600 text-white shadow'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Categories ({categories.length})
          </button>
          <button
            onClick={() => setActiveSubTab('merchants')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeSubTab === 'merchants'
                ? 'bg-rose-600 text-white shadow'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Merchants ({merchants.length})
          </button>
          <button
            onClick={() => setActiveSubTab('customers')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeSubTab === 'customers'
                ? 'bg-rose-600 text-white shadow'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Customers ({customers.length})
          </button>
          <button
            onClick={() => setActiveSubTab('triggers')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeSubTab === 'triggers'
                ? 'bg-rose-600 text-white shadow'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            Triggers ({triggers.length})
          </button>
        </div>

        {/* Search */}
        {activeSubTab !== 'categories' && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeSubTab}...`}
              className="bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:border-rose-500 w-full sm:w-64"
            />
          </div>
        )}
      </div>

      {/* 1. CATEGORIES EXPLORER */}
      {activeSubTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Category Selector Side Menu */}
          <div className="lg:col-span-3 space-y-2">
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.slug);
              const isSelected = selectedCategorySlug === cat.slug;
              return (
                <button
                  key={cat.slug}
                  onClick={() => setSelectedCategorySlug(cat.slug)}
                  className={`w-full p-3.5 rounded-xl text-left border transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-rose-500/10 border-rose-500/50 text-white shadow'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">{cat.display_name}</h4>
                      <p className="text-[11px] text-slate-400 font-mono">{cat.voice?.tone}</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-rose-400' : 'text-slate-600'}`} />
                </button>
              );
            })}
          </div>

          {/* Category Details View */}
          {selectedCat && (
            <div className="lg:col-span-9 space-y-6">
              {/* Category Voice & Rules */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <span>{selectedCat.display_name} — Category Voice & Guardrails</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Tone: <span className="text-rose-400 font-mono font-semibold">{selectedCat.voice?.tone}</span> | Register: <span className="text-amber-400 font-mono">{selectedCat.voice?.register || 'collegial'}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Allowed Vocab */}
                  <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-2">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                      Allowed Industry Vocabulary
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCat.voice?.vocab_allowed?.map((term, i) => (
                        <span key={i} className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono">
                          {term}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Taboo Vocab */}
                  <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-2">
                    <span className="text-xs font-bold text-rose-400 uppercase tracking-wider block">
                      Taboo Vocabulary (Penalized -2 by Judge)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCat.voice?.vocab_taboo?.map((term, i) => (
                        <span key={i} className="text-xs px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20 font-mono">
                          {term}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Research Digest & Content Library */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Research Digest Items ({selectedCat.digest?.length || 0})
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedCat.digest?.map((item) => (
                    <div key={item.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px] uppercase font-bold">
                          {item.kind}
                        </span>
                        <span className="text-rose-400 font-mono text-[10px]">
                          {item.source}
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-100 text-xs leading-snug">{item.title}</h5>
                      <p className="text-slate-400 text-[11px] leading-relaxed">{item.summary}</p>
                      {item.actionable && (
                        <div className="pt-1.5 border-t border-slate-800 text-[11px] text-amber-300">
                          <span className="font-semibold">Actionable:</span> {item.actionable}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Offer Catalog */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <h4 className="text-sm font-bold text-white">Standard Offer Catalog ({selectedCat.offer_catalog?.length || 0})</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {selectedCat.offer_catalog?.map((off) => (
                    <div key={off.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
                      <span className="text-[10px] text-slate-500 font-mono">{off.id}</span>
                      <h6 className="font-bold text-slate-200">{off.title}</h6>
                      <div className="flex justify-between text-slate-400 text-[11px] pt-1">
                        <span>Audience: {off.audience}</span>
                        <span className="text-emerald-400 font-mono font-bold">₹{off.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. MERCHANTS EXPLORER */}
      {activeSubTab === 'merchants' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {filteredMerchants.map((m) => {
              const isSelected = selectedMerchant?.merchant_id === m.merchant_id;
              return (
                <div
                  key={m.merchant_id}
                  onClick={() => setSelectedMerchant(m)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? 'bg-slate-800 border-rose-500 shadow'
                      : 'bg-slate-900/60 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-sm font-bold text-white">{m.identity.name}</h4>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-rose-400 font-mono">
                      {m.category_slug}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {m.identity.locality}, {m.identity.city} • Owner: {m.identity.owner_first_name || 'Owner'}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-[11px] font-mono text-slate-400">
                    <span className="text-emerald-400">{m.performance.views.toLocaleString()} views</span>
                    <span className="text-cyan-400">{m.performance.calls} calls</span>
                    <span className="text-amber-400">{(m.performance.ctr * 100).toFixed(1)}% CTR</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Merchant Details */}
          {selectedMerchant && (
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-xs font-mono text-rose-400 uppercase">{selectedMerchant.merchant_id}</span>
                  <h3 className="text-lg font-bold text-white">{selectedMerchant.identity.name}</h3>
                  <p className="text-xs text-slate-400">
                    {selectedMerchant.identity.locality}, {selectedMerchant.identity.city} (Est. {selectedMerchant.identity.established_year || 2018})
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                    {selectedMerchant.subscription.plan} Plan
                  </span>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">30d Views</span>
                  <span className="text-lg font-black font-mono text-emerald-400">{selectedMerchant.performance.views.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">30d Calls</span>
                  <span className="text-lg font-black font-mono text-cyan-400">{selectedMerchant.performance.calls}</span>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">CTR</span>
                  <span className="text-lg font-black font-mono text-amber-400">{(selectedMerchant.performance.ctr * 100).toFixed(1)}%</span>
                </div>
              </div>

              {/* Active Offers */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Active / Configured Offers
                </span>
                <div className="space-y-1.5">
                  {selectedMerchant.offers?.map((off) => (
                    <div key={off.id} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-xs flex justify-between items-center">
                      <span className="font-semibold text-slate-200">{off.title}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${off.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                        {off.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Signals */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Automated Trigger Signals
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedMerchant.signals?.map((sig, idx) => (
                    <span key={idx} className="text-xs px-2.5 py-1 rounded bg-slate-950 text-rose-300 border border-slate-800 font-mono">
                      {sig}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. CUSTOMERS EXPLORER */}
      {activeSubTab === 'customers' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <span>Showing {filteredCustomers.length} registered customers with consent</span>
            <span>Channel: WhatsApp</span>
          </div>
          <div className="divide-y divide-slate-800 max-h-[560px] overflow-y-auto">
            {filteredCustomers.map((cust) => (
              <div key={cust.customer_id} className="p-4 hover:bg-slate-800/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-white text-sm">{cust.identity.name}</span>
                    <span className="text-slate-500 font-mono">{cust.identity.phone_redacted}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-emerald-400 font-mono text-[10px]">
                      {cust.state}
                    </span>
                  </div>
                  <p className="text-slate-400">
                    Merchant: <span className="font-mono text-slate-300">{cust.merchant_id}</span> | Visits: <span className="text-slate-200 font-bold">{cust.relationship.visits_total}</span> | LTV: ₹{cust.relationship.lifetime_value || 0}
                  </p>
                </div>
                <div className="text-right sm:text-right font-mono text-slate-400 text-[11px]">
                  <div>Slot Pref: <span className="text-rose-400">{cust.preferences.preferred_slots || 'any'}</span></div>
                  <div>Lang: <span className="text-amber-400">{cust.identity.language_pref}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. TRIGGERS EXPLORER */}
      {activeSubTab === 'triggers' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <span>Showing {filteredTriggers.length} proactive challenge triggers</span>
            <span>Urgency range: 1-3</span>
          </div>
          <div className="divide-y divide-slate-800 max-h-[560px] overflow-y-auto">
            {filteredTriggers.map((trg) => (
              <div key={trg.id} className="p-4 hover:bg-slate-800/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-rose-400 font-mono font-bold">
                      {trg.kind}
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">{trg.id}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${trg.source === 'external' ? 'bg-purple-500/20 text-purple-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
                      {trg.source}
                    </span>
                  </div>
                  <p className="text-slate-300">
                    Scope: <span className="font-semibold text-white">{trg.scope}</span> | Merchant: <span className="font-mono text-slate-400">{trg.merchant_id}</span>
                  </p>
                </div>
                <div className="text-right font-mono text-slate-400 text-[11px]">
                  <div>Urgency: <span className="text-amber-400 font-bold">{trg.urgency}/3</span></div>
                  <div>Suppression: <span className="text-slate-500">{trg.suppression_key.slice(0, 25)}...</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
