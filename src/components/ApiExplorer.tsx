import React, { useState } from 'react';
import { Code2, Play, Copy, Check, Terminal, Zap, Send, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const ApiExplorer: React.FC = () => {
  const [activeEndpoint, setActiveEndpoint] = useState<string>('healthz');
  const [responseOutput, setResponseOutput] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Custom request body states
  const [contextBody, setContextBody] = useState<string>(
    JSON.stringify(
      {
        scope: "merchant",
        context_id: "m_test_custom",
        version: 1,
        payload: {
          merchant_id: "m_test_custom",
          category_slug: "dentists",
          identity: {
            name: "Apex Smiles Clinic",
            city: "Delhi",
            locality: "Saket",
            owner_first_name: "Dr. Vikram"
          },
          performance: { views: 3200, calls: 45, ctr: 0.038 },
          subscription: { status: "active", plan: "Pro", days_remaining: 120 }
        }
      },
      null,
      2
    )
  );

  const [tickBody, setTickBody] = useState<string>(
    JSON.stringify(
      {
        available_triggers: ["trg_001_jida_oct_2026"]
      },
      null,
      2
    )
  );

  const [replyBody, setReplyBody] = useState<string>(
    JSON.stringify(
      {
        conversation_id: "conv_m_001_drmeera_sim",
        merchant_id: "m_001_drmeera",
        message: "Ok lets do it. Whats next?",
        turn_number: 2,
        from_role: "merchant"
      },
      null,
      2
    )
  );

  const executeEndpoint = async (endpoint: string) => {
    setIsLoading(true);
    setResponseOutput(null);

    try {
      let res: Response;
      if (endpoint === 'healthz') {
        res = await fetch('/v1/healthz');
      } else if (endpoint === 'metadata') {
        res = await fetch('/v1/metadata');
      } else if (endpoint === 'context') {
        res = await fetch('/v1/context', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: contextBody
        });
      } else if (endpoint === 'tick') {
        res = await fetch('/v1/tick', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: tickBody
        });
      } else if (endpoint === 'reply') {
        res = await fetch('/v1/reply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: replyBody
        });
      } else {
        return;
      }

      const data = await res.json();
      setResponseOutput({ status: res.status, ok: res.ok, data });
    } catch (err: any) {
      setResponseOutput({ error: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  const getCurlSnippet = (ep: string) => {
    switch (ep) {
      case 'healthz':
        return 'curl -X GET http://localhost:3000/v1/healthz';
      case 'metadata':
        return 'curl -X GET http://localhost:3000/v1/metadata';
      case 'context':
        return `curl -X POST http://localhost:3000/v1/context \\\n  -H "Content-Type: application/json" \\\n  -d '${contextBody.replace(/'/g, "'\\''")}'`;
      case 'tick':
        return `curl -X POST http://localhost:3000/v1/tick \\\n  -H "Content-Type: application/json" \\\n  -d '${tickBody.replace(/'/g, "'\\''")}'`;
      case 'reply':
        return `curl -X POST http://localhost:3000/v1/reply \\\n  -H "Content-Type: application/json" \\\n  -d '${replyBody.replace(/'/g, "'\\''")}'`;
      default:
        return '';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Endpoint Selector & Request Config */}
      <div className="lg:col-span-6 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Code2 className="w-5 h-5 text-rose-400" />
            API Contract Live Probe
          </h3>
          <p className="text-xs text-slate-400">
            Directly probe the 5 HTTP endpoints defined in the magicpin AI Challenge specifications.
          </p>

          {/* Endpoint Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'healthz', method: 'GET', path: '/v1/healthz' },
              { id: 'metadata', method: 'GET', path: '/v1/metadata' },
              { id: 'context', method: 'POST', path: '/v1/context' },
              { id: 'tick', method: 'POST', path: '/v1/tick' },
              { id: 'reply', method: 'POST', path: '/v1/reply' },
            ].map((ep) => (
              <button
                key={ep.id}
                onClick={() => {
                  setActiveEndpoint(ep.id);
                  setResponseOutput(null);
                }}
                className={`p-2.5 rounded-xl border text-left font-mono text-xs transition ${
                  activeEndpoint === ep.id
                    ? 'bg-rose-500/10 border-rose-500 text-white shadow'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <span className={ep.method === 'GET' ? 'text-cyan-400' : 'text-emerald-400'}>
                    {ep.method}
                  </span>
                  <span>{ep.path}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Request Payload Editor */}
          {activeEndpoint === 'context' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                JSON Request Body (POST /v1/context)
              </label>
              <textarea
                value={contextBody}
                onChange={(e) => setContextBody(e.target.value)}
                rows={10}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>
          )}

          {activeEndpoint === 'tick' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                JSON Request Body (POST /v1/tick)
              </label>
              <textarea
                value={tickBody}
                onChange={(e) => setTickBody(e.target.value)}
                rows={6}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>
          )}

          {activeEndpoint === 'reply' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                JSON Request Body (POST /v1/reply)
              </label>
              <textarea
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                rows={8}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>
          )}

          <button
            onClick={() => executeEndpoint(activeEndpoint)}
            disabled={isLoading}
            className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-rose-600/30 transition flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <Play className={`w-4 h-4 ${isLoading ? 'animate-spin' : 'fill-white'}`} />
            <span>Send Request</span>
          </button>
        </div>

        {/* cURL snippet */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-slate-400" /> Equivalent cURL Command
            </span>
            <button
              onClick={() => copyToClipboard(getCurlSnippet(activeEndpoint))}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 bg-slate-800 px-2 py-1 rounded"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-3 bg-slate-950 rounded-xl font-mono text-xs text-slate-300 overflow-x-auto whitespace-pre-wrap">
            {getCurlSnippet(activeEndpoint)}
          </pre>
        </div>
      </div>

      {/* Right: Response Inspector */}
      <div className="lg:col-span-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col h-full min-h-[500px]">
          <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-300">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>HTTP Response Output</span>
            </div>
            {responseOutput && (
              <span className={`text-xs px-2.5 py-0.5 rounded font-mono font-bold ${
                responseOutput.ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
              }`}>
                HTTP {responseOutput.status || 500}
              </span>
            )}
          </div>

          <div className="flex-1 p-5 bg-slate-950 overflow-y-auto">
            {responseOutput ? (
              <pre className="font-mono text-xs text-emerald-400 leading-relaxed">
                {JSON.stringify(responseOutput.data || responseOutput, null, 2)}
              </pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500">
                <Code2 className="w-10 h-10 text-slate-700 mb-2" />
                <p className="text-xs">Click "Send Request" to view live server JSON responses.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
