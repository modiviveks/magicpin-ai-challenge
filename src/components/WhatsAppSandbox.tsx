import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, Check, CheckCheck, RefreshCw, Zap, ShieldAlert, CornerDownLeft, Layers } from 'lucide-react';
import { MerchantContext, CategoryContext, TriggerContext } from '../types';

interface WhatsAppSandboxProps {
  categories: CategoryContext[];
  merchants: MerchantContext[];
  triggers: TriggerContext[];
}

interface MessageTurn {
  id: string;
  from: 'vera' | 'merchant' | 'customer';
  text: string;
  ts: string;
  meta?: {
    cta?: string;
    rationale?: string;
    action?: string;
    wait_seconds?: number;
  };
}

export const WhatsAppSandbox: React.FC<WhatsAppSandboxProps> = ({ categories, merchants, triggers }) => {
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>(merchants[0]?.merchant_id || '');
  const [selectedTriggerKind, setSelectedTriggerKind] = useState<string>('research_digest');
  const [conversation, setConversation] = useState<MessageTurn[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [turnCount, setTurnCount] = useState<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedMerchant = merchants.find(m => m.merchant_id === selectedMerchantId) || merchants[0];
  const selectedCategory = categories.find(c => c.slug === selectedMerchant?.category_slug);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  // Proactively trigger initial outreach
  const triggerOutreach = async () => {
    if (!selectedMerchant) return;
    setIsLoading(true);

    try {
      // Find or construct trigger
      const dummyTrg: TriggerContext = {
        id: `trg_${Date.now()}_${selectedTriggerKind}_${selectedMerchant.merchant_id.slice(0, 10)}`,
        scope: 'merchant',
        kind: selectedTriggerKind,
        source: selectedTriggerKind === 'research_digest' ? 'external' : 'internal',
        merchant_id: selectedMerchant.merchant_id,
        payload: {
          category: selectedMerchant.category_slug,
          metric_or_topic: selectedTriggerKind
        },
        urgency: 2,
        suppression_key: `${selectedTriggerKind}:${selectedMerchant.merchant_id}`,
        expires_at: '2026-12-31T00:00:00Z'
      };

      // Push trigger context
      await fetch('/v1/context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'trigger',
          context_id: dummyTrg.id,
          version: 1,
          payload: dummyTrg
        })
      });

      // Call POST /v1/tick
      const tickRes = await fetch('/v1/tick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          available_triggers: [dummyTrg.id]
        })
      });

      const tickData = await tickRes.json();
      if (tickData.actions && tickData.actions.length > 0) {
        const action = tickData.actions[0];
        setConversation([
          {
            id: `msg_${Date.now()}`,
            from: 'vera',
            text: action.body,
            ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            meta: {
              cta: action.cta,
              rationale: action.rationale
            }
          }
        ]);
        setTurnCount(1);
      }
    } catch (err) {
      console.error('Error triggering outreach:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Reply as merchant
  const sendReply = async (customText?: string) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() || !selectedMerchant) return;

    const userTurn: MessageTurn = {
      id: `msg_user_${Date.now()}`,
      from: 'merchant',
      text: textToSend,
      ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConversation(prev => [...prev, userTurn]);
    if (!customText) setInputMessage('');
    setIsLoading(true);

    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);

    try {
      const convId = `conv_${selectedMerchant.merchant_id}_sandbox`;
      const res = await fetch('/v1/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: convId,
          merchant_id: selectedMerchant.merchant_id,
          message: textToSend,
          turn_number: nextTurn,
          from_role: 'merchant'
        })
      });

      const replyData = await res.json();
      if (replyData.action === 'send' && replyData.body) {
        setConversation(prev => [
          ...prev,
          {
            id: `msg_bot_${Date.now()}`,
            from: 'vera',
            text: replyData.body,
            ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            meta: {
              cta: replyData.cta,
              rationale: replyData.rationale,
              action: replyData.action
            }
          }
        ]);
      } else if (replyData.action === 'wait') {
        setConversation(prev => [
          ...prev,
          {
            id: `msg_bot_${Date.now()}`,
            from: 'vera',
            text: `[Vera State: Backing off for ${replyData.wait_seconds}s (Auto-reply detected)]`,
            ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            meta: {
              rationale: replyData.rationale,
              action: 'wait'
            }
          }
        ]);
      } else if (replyData.action === 'end') {
        setConversation(prev => [
          ...prev,
          {
            id: `msg_bot_${Date.now()}`,
            from: 'vera',
            text: `[Vera State: Conversation Gracefully Ended & Trigger Suppressed]`,
            ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            meta: {
              rationale: replyData.rationale,
              action: 'end'
            }
          }
        ]);
      }
    } catch (err) {
      console.error('Error sending reply:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const resetSandbox = () => {
    setConversation([]);
    setTurnCount(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column: Context Configuration */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-400" />
              4-Context Sandbox Controls
            </h3>
            <button
              onClick={resetSandbox}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Select Merchant */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              1. Target Merchant
            </label>
            <select
              value={selectedMerchantId}
              onChange={(e) => {
                setSelectedMerchantId(e.target.value);
                resetSandbox();
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500 font-sans"
            >
              {merchants.slice(0, 20).map((m) => (
                <option key={m.merchant_id} value={m.merchant_id}>
                  {m.identity.name} ({m.category_slug} - {m.identity.city})
                </option>
              ))}
            </select>
          </div>

          {/* Merchant Profile Badge */}
          {selectedMerchant && (
            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Owner:</span>
                <span className="text-slate-200 font-semibold">{selectedMerchant.identity.owner_first_name || 'Owner'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Locality:</span>
                <span className="text-slate-200">{selectedMerchant.identity.locality}, {selectedMerchant.identity.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">30d Performance:</span>
                <span className="text-emerald-400 font-mono font-medium">{selectedMerchant.performance.views.toLocaleString()} views / {selectedMerchant.performance.calls} calls</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Category Tone:</span>
                <span className="text-rose-400 font-mono">{selectedCategory?.voice?.tone || 'peer_clinical'}</span>
              </div>
            </div>
          )}

          {/* Select Trigger Kind */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              2. Proactive Trigger Event
            </label>
            <select
              value={selectedTriggerKind}
              onChange={(e) => setSelectedTriggerKind(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500 font-sans"
            >
              <option value="research_digest">Research Digest (JIDA Clinical / Trend)</option>
              <option value="perf_dip">Performance Dip (-35% calls drop)</option>
              <option value="perf_spike">Performance Spike (+28% views growth)</option>
              <option value="milestone_reached">Milestone Reached (Review threshold)</option>
              <option value="dormant_with_vera">Dormant Check-in (CTR benchmark)</option>
              <option value="competitor_opened">Competitor Opened (Local threat)</option>
              <option value="festival_upcoming">Festival Season Footfalls</option>
              <option value="renewal_due">Subscription Renewal Due</option>
            </select>
          </div>

          {/* Trigger Button */}
          <button
            onClick={triggerOutreach}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-rose-600/30 transition flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Generate Vera Outreach (POST /v1/tick)</span>
          </button>
        </div>

        {/* Quick Test Prompt Shortcuts */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-2.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Simulate Merchant Responses
          </label>
          <div className="space-y-1.5">
            <button
              onClick={() => sendReply("Ok lets do it. Whats next?")}
              disabled={isLoading || conversation.length === 0}
              className="w-full text-left p-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs text-slate-200 border border-slate-800 transition flex items-center justify-between"
            >
              <span>"Ok lets do it. Whats next?"</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">Action Mode</span>
            </button>

            <button
              onClick={() => sendReply("Thank you for contacting us! Our team will respond shortly.")}
              disabled={isLoading || conversation.length === 0}
              className="w-full text-left p-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs text-slate-200 border border-slate-800 transition flex items-center justify-between"
            >
              <span>"Thank you for contacting us..."</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">Auto-Reply</span>
            </button>

            <button
              onClick={() => sendReply("Can you help me file my GST returns?")}
              disabled={isLoading || conversation.length === 0}
              className="w-full text-left p-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs text-slate-200 border border-slate-800 transition flex items-center justify-between"
            >
              <span>"Can you help me file my GST?"</span>
              <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded">Out of Scope</span>
            </button>

            <button
              onClick={() => sendReply("Stop messaging me. This is useless spam.")}
              disabled={isLoading || conversation.length === 0}
              className="w-full text-left p-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-xs text-slate-200 border border-slate-800 transition flex items-center justify-between"
            >
              <span>"Stop messaging me. This is spam."</span>
              <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded">Opt-Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: WhatsApp Interactive Phone Mockup */}
      <div className="lg:col-span-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col h-[640px]">
          {/* WhatsApp Header */}
          <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold shadow">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  Vera (magicpin AI)
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Talking with: <span className="text-slate-200 font-semibold">{selectedMerchant?.identity.name}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-mono border border-slate-700">
                Turn {turnCount}
              </span>
            </div>
          </div>

          {/* Conversation Stream */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#0a101d] bg-opacity-95">
            {conversation.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-6">
                <Bot className="w-12 h-12 text-slate-600 mb-3 animate-bounce" />
                <p className="text-sm text-slate-300 font-medium mb-1">WhatsApp Conversation Sandbox</p>
                <p className="text-xs text-slate-500 max-w-sm">
                  Click <strong>"Generate Vera Outreach"</strong> on the left to trigger the first proactive 4-context message!
                </p>
              </div>
            ) : (
              conversation.map((msg) => {
                const isVera = msg.from === 'vera';
                const isSystemNotice = msg.text.startsWith('[Vera State:');

                if (isSystemNotice) {
                  return (
                    <div key={msg.id} className="flex justify-center my-2">
                      <div className="text-xs bg-slate-800/90 text-amber-300 border border-slate-700 px-3 py-1.5 rounded-full font-mono shadow">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isVera ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-4 shadow-md text-sm leading-relaxed ${
                        isVera
                          ? 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/80'
                          : 'bg-emerald-700 text-white rounded-tr-none'
                      }`}
                    >
                      <p className="whitespace-pre-wrap font-sans">{msg.text}</p>
                      <div className="flex items-center justify-end gap-1 text-[10px] opacity-70 mt-1.5 font-mono">
                        <span>{msg.ts}</span>
                        {!isVera && <CheckCheck className="w-3 h-3 text-cyan-300" />}
                      </div>
                    </div>

                    {/* Metadata & Rationale Badge for Vera Messages */}
                    {isVera && msg.meta && (
                      <div className="mt-1 ml-1 text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
                        {msg.meta.cta && (
                          <span className="px-2 py-0.5 rounded bg-slate-900 text-rose-400 border border-slate-800 font-mono">
                            CTA: {msg.meta.cta}
                          </span>
                        )}
                        {msg.meta.rationale && (
                          <span className="italic text-slate-400">
                            "{msg.meta.rationale}"
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendReply()}
              placeholder="Type message as merchant / customer..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 font-sans"
            />
            <button
              onClick={() => sendReply()}
              disabled={isLoading || !inputMessage.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white p-2.5 rounded-xl transition shadow-md shadow-emerald-600/30 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
