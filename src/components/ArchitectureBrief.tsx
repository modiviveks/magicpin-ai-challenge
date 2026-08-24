import React from 'react';
import { BookOpen, Layers, ShieldCheck, Zap, Award, Target, MessageSquare, AlertCircle } from 'lucide-react';

export const ArchitectureBrief: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Overview Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">magicpin AI Challenge: Architecture & Rubric</h2>
            <p className="text-xs text-slate-400 font-mono">The 4-Context Composition Engine & Judge Rubric</p>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          The goal of this challenge is to build <strong>Vera</strong> — an automated merchant relationship manager for magicpin. Vera proactively composes high-conversion WhatsApp outreach by unifying 4 distinct context layers and autonomously responds across multi-turn merchant/customer conversations.
        </p>
      </div>

      {/* 4 Context Layers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 font-bold text-xs flex items-center justify-center font-mono">1</span>
            <h3 className="text-sm font-bold text-white">Category Context (Layer 1)</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Informs the industry vertical conventions, permitted clinical/operator vocabulary, forbidden taboo words (e.g. "guaranteed", "100% cure"), peer benchmarks, research digests, and seasonal beats.
          </p>
          <div className="text-[11px] font-mono text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            Dentists • Salons • Restaurants • Gyms • Pharmacies
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 font-bold text-xs flex items-center justify-center font-mono">2</span>
            <h3 className="text-sm font-bold text-white">Merchant Context (Layer 2)</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Personalizes to owner first name, business identity, locality, verified status, 30-day views/calls, CTR compared to peer averages, active service catalog offers, and subscription state.
          </p>
          <div className="text-[11px] font-mono text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            Dr. Meera • Karol Bagh • 1,820 views • Active ₹299 Cleaning
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center font-mono">3</span>
            <h3 className="text-sm font-bold text-white">Trigger Context (Layer 3)</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Event driving "Why Now": External research publication (JIDA), internal metric dips/spikes, review threshold milestones, competitor openings, and subscription expiry.
          </p>
          <div className="text-[11px] font-mono text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            External / Internal Events • Urgency 1-3 • Suppression Keys
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-bold text-xs flex items-center justify-center font-mono">4</span>
            <h3 className="text-sm font-bold text-white">Customer Context (Layer 4)</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            When trigger is customer-facing, personalizes on behalf of merchant: recall intervals (6-month cleaning), slot preferences (weekend morning), language preferences, and consent verification.
          </p>
          <div className="text-[11px] font-mono text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            Recall Due • Sat 11 AM vs Sun 10 AM • Multi-choice CTA
          </div>
        </div>
      </div>

      {/* 5-Dimension Judge Rubric */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" />
          50-Point Enterprise Evaluation Rubric
        </h3>

        <div className="space-y-3">
          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-rose-400">1. Specificity (0-10):</span>
              <p className="text-slate-400 mt-0.5">Anchored with verifiable numbers, citations (e.g. JIDA Oct 2026, trial n=2100), and pricing (@ ₹299).</p>
            </div>
            <span className="font-mono font-bold text-white">10 pts</span>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-emerald-400">2. Category Fit (0-10):</span>
              <p className="text-slate-400 mt-0.5">Doctor peer tone for clinics (Dr. salutation), operator tone for restaurants/salons. No taboo terms.</p>
            </div>
            <span className="font-mono font-bold text-white">10 pts</span>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-amber-400">3. Merchant Fit (0-10):</span>
              <p className="text-slate-400 mt-0.5">Grounds in owner name, locality, actual performance metrics, and Hindi-English natural mix.</p>
            </div>
            <span className="font-mono font-bold text-white">10 pts</span>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-purple-400">4. Decision Quality / Trigger Relevance (0-10):</span>
              <p className="text-slate-400 mt-0.5">Communicates why now by connecting directly to the trigger event and actionable remedy.</p>
            </div>
            <span className="font-mono font-bold text-white">10 pts</span>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-cyan-400">5. Engagement Compulsion (0-10):</span>
              <p className="text-slate-400 mt-0.5">Psychological compulsion levers (loss aversion, curiosity, effort externalization) with single clear CTA.</p>
            </div>
            <span className="font-mono font-bold text-white">10 pts</span>
          </div>
        </div>
      </div>
    </div>
  );
};
