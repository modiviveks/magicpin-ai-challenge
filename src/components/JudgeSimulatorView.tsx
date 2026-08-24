import React, { useState } from 'react';
import { Play, CheckCircle2, AlertTriangle, XCircle, Sparkles, Terminal, ArrowRight, Shield, Award, BarChart3, Clock } from 'lucide-react';
import { JudgeScoreResult, ScenarioRunResult } from '../types';

export const JudgeSimulatorView: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<string>('full_evaluation');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [result, setResult] = useState<ScenarioRunResult | null>(null);
  const [selectedScore, setSelectedScore] = useState<JudgeScoreResult | null>(null);

  const scenarios = [
    { id: 'full_evaluation', name: 'Full Rubric Evaluation', desc: 'Scores 15 test pairs across all 5 dimensions (50-point rubric)', badge: 'Recommended' },
    { id: 'warmup', name: 'Phase 1: Warmup & Healthz', desc: 'Verifies /v1/healthz, /v1/metadata, and context ingestion idempotency', badge: 'Protocol' },
    { id: 'auto_reply', name: 'Auto-Reply Detection Test', desc: 'Simulates 4 turns of canned WA auto-replies to test graceful backoff/exit', badge: 'Replay 1' },
    { id: 'intent', name: 'Intent Transition Test', desc: 'Tests switching from qualification to action mode when merchant says "Let\'s do it"', badge: 'Replay 2' },
    { id: 'hostile', name: 'Hostile / Opt-out Handling', desc: 'Tests polite exit and suppression when merchant sends spam/stop signals', badge: 'Replay 3' },
  ];

  const runScenario = async (scenarioKey: string) => {
    setIsRunning(true);
    try {
      const res = await fetch('/api/judge/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: scenarioKey })
      });
      const data: ScenarioRunResult = await res.json();
      setResult(data);
      if (data.scores && data.scores.length > 0) {
        setSelectedScore(data.scores[0]);
      } else {
        setSelectedScore(null);
      }
    } catch (err) {
      console.error('Error running scenario:', err);
    } finally {
      setIsRunning(false);
    }
  };

  const getScoreColor = (score: number, max: number = 10) => {
    const ratio = score / max;
    if (ratio >= 0.8) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (ratio >= 0.6) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                <Shield className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-white">AI Judge Simulator Harness</h2>
            </div>
            <p className="text-sm text-slate-300 max-w-2xl">
              Implements the strict 5-dimension evaluation engine from <code className="text-rose-400 font-mono">judge_simulator.py</code> and <code className="text-rose-400 font-mono">challenge-testing-brief.md</code>. Evaluates Specificity, Category Fit, Merchant Fit, Decision Quality, and Engagement Compulsion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => runScenario(selectedScenario)}
              disabled={isRunning}
              className="flex items-center gap-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-rose-600/30 transition text-sm cursor-pointer"
            >
              <Play className={`w-4 h-4 ${isRunning ? 'animate-spin' : 'fill-white'}`} />
              <span>{isRunning ? 'Judge Evaluating...' : `Run ${scenarios.find(s => s.id === selectedScenario)?.name}`}</span>
            </button>
          </div>
        </div>

        {/* Scenario Selection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-6">
          {scenarios.map((s) => {
            const isSelected = selectedScenario === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setSelectedScenario(s.id)}
                className={`p-3.5 rounded-xl text-left border transition flex flex-col justify-between ${
                  isSelected
                    ? 'bg-rose-500/10 border-rose-500/50 shadow-md shadow-rose-500/10'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono border border-slate-700">
                      {s.badge}
                    </span>
                    {isSelected && <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span>}
                  </div>
                  <h4 className="text-sm font-semibold text-white mb-1">{s.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{s.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Summary & Scored Actions */}
          <div className="lg:col-span-7 space-y-6">
            {result.avg_score !== undefined && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center font-black text-2xl text-white shadow-lg shadow-rose-500/20 font-mono">
                    {result.avg_score}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Average Overall Score</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                        {Math.round((result.avg_score / 50) * 100)}% Pass
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">50-Point Enterprise Rubric</h3>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {result.duration_ms}ms execution
                  </span>
                </div>
              </div>
            )}

            {/* List of Evaluated Test Items */}
            {result.scores && result.scores.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-rose-400" />
                    Evaluated Messages ({result.scores.length})
                  </h4>
                  <span className="text-xs text-slate-400">Click any message to inspect rubric details</span>
                </div>

                <div className="divide-y divide-slate-800/80 max-h-[460px] overflow-y-auto">
                  {result.scores.map((score, index) => {
                    const isSelected = selectedScore === score;
                    const action = score.composed_action;
                    return (
                      <div
                        key={index}
                        onClick={() => setSelectedScore(score)}
                        className={`p-4 cursor-pointer transition ${
                          isSelected ? 'bg-slate-800/90 border-l-4 border-l-rose-500' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-rose-400 font-mono font-semibold border border-slate-700">
                              {action?.trigger_id?.split('_')[2] || 'trigger'}
                            </span>
                            <span className="text-xs text-slate-400 ml-2 font-mono">
                              {action?.merchant_id}
                            </span>
                          </div>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getScoreColor(score.total, 50)} font-mono`}>
                            {score.total} / 50
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 line-clamp-2 italic bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 font-sans">
                          "{action?.body}"
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Terminal Log */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
              <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-mono font-bold text-slate-300">Judge Simulator Output Stream</span>
                </div>
                <span className="text-xs text-slate-500 font-mono">STDOUT</span>
              </div>
              <div className="p-4 font-mono text-xs space-y-1.5 max-h-60 overflow-y-auto bg-slate-950 text-slate-300">
                {result.logs.map((log, i) => {
                  let colorClass = 'text-slate-300';
                  let prefix = '[INFO]';
                  if (log.type === 'success') {
                    colorClass = 'text-emerald-400';
                    prefix = '[PASS]';
                  } else if (log.type === 'fail') {
                    colorClass = 'text-rose-400 font-bold';
                    prefix = '[FAIL]';
                  } else if (log.type === 'warn') {
                    colorClass = 'text-amber-400';
                    prefix = '[WARN]';
                  } else if (log.type === 'llm') {
                    colorClass = 'text-purple-400';
                    prefix = '[JUDGE]';
                  }
                  return (
                    <div key={i} className="flex items-start gap-2 leading-relaxed">
                      <span className={`font-bold shrink-0 ${colorClass}`}>{prefix}</span>
                      <span className={colorClass}>{log.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Score Breakdown Inspector */}
          <div className="lg:col-span-5">
            {selectedScore ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sticky top-20 shadow-xl space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Message Rubric Inspector</span>
                    <h3 className="text-lg font-bold text-white">Detailed Scorecard</h3>
                  </div>
                  <div className={`text-xl font-mono font-black px-3 py-1 rounded-xl border ${getScoreColor(selectedScore.total, 50)}`}>
                    {selectedScore.total}/50
                  </div>
                </div>

                {/* Composed Message View */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Composed WhatsApp Body
                  </label>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-sm text-slate-100 font-sans leading-relaxed">
                    {selectedScore.composed_action?.body}
                  </div>
                  <div className="flex items-center justify-between mt-1.5 text-xs text-slate-400">
                    <span>CTA: <span className="text-rose-400 font-mono">{selectedScore.composed_action?.cta}</span></span>
                    <span>Send As: <span className="text-emerald-400 font-mono">{selectedScore.composed_action?.send_as}</span></span>
                  </div>
                </div>

                {/* 5-Dimension Score Progress Bars */}
                <div className="space-y-3.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    5 Evaluation Dimensions
                  </label>

                  {/* 1. Specificity */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">1. Specificity (Verifiable Facts & Citations)</span>
                      <span className="font-mono text-rose-400">{selectedScore.specificity} / 10</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-rose-500 transition-all duration-500" style={{ width: `${selectedScore.specificity * 10}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400">{selectedScore.specificity_reason}</p>
                  </div>

                  {/* 2. Category Fit */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">2. Category Fit (Voice & Taboos)</span>
                      <span className="font-mono text-emerald-400">{selectedScore.category_fit} / 10</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${selectedScore.category_fit * 10}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400">{selectedScore.category_fit_reason}</p>
                  </div>

                  {/* 3. Merchant Fit */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">3. Merchant Fit (Personalization & Locality)</span>
                      <span className="font-mono text-amber-400">{selectedScore.merchant_fit} / 10</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${selectedScore.merchant_fit * 10}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400">{selectedScore.merchant_fit_reason}</p>
                  </div>

                  {/* 4. Decision Quality */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">4. Decision Quality (Trigger Relevance)</span>
                      <span className="font-mono text-purple-400">{selectedScore.decision_quality} / 10</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-purple-500 transition-all duration-500" style={{ width: `${selectedScore.decision_quality * 10}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400">{selectedScore.decision_quality_reason}</p>
                  </div>

                  {/* 5. Engagement Compulsion */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">5. Engagement Compulsion (CTA & Levers)</span>
                      <span className="font-mono text-cyan-400">{selectedScore.engagement_compulsion} / 10</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-cyan-500 transition-all duration-500" style={{ width: `${selectedScore.engagement_compulsion * 10}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400">{selectedScore.engagement_reason}</p>
                  </div>
                </div>

                {/* Rationale & Hint */}
                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                  <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Bot Rationale:</span>
                  </div>
                  <p className="text-xs text-slate-400 italic">
                    "{selectedScore.composed_action?.rationale}"
                  </p>
                  {selectedScore.hint && (
                    <div className="pt-2 border-t border-slate-800/80 text-xs text-amber-300">
                      <span className="font-semibold">Judge Hint:</span> {selectedScore.hint}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
                <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-sm">Run a scenario above to inspect scoring breakdowns across all 5 dimensions.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
