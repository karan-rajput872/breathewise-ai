'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  Bot,
  Send,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  MessageSquare,
  ArrowRight,
  Trash2
} from 'lucide-react';

let chatMsgCounter = 0;
function generateChatId(prefix: 'user' | 'ai'): string {
  chatMsgCounter += 1;
  return `${prefix}_${Date.now()}_${chatMsgCounter}`;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text?: string;
  advisorData?: {
    directAnswer: string;
    environmentalJustification: string;
    actionableSteps: string[];
    householdBeneficiary: string;
    safetyOrMedicalDisclaimer: string;
    confidenceLevel: string;
    model?: string | null;
    isFallback?: boolean;
    source?: string;
  };
}

const CHAT_STORAGE_KEY = 'breathewise_advisor_chat_v1';

export default function AdvisorPage() {
  const { aqiResult, weather } = useAirData();
  const { profile } = useProfile();

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isRestored, setIsRestored] = useState(false);

  const buildWelcomeMessage = useCallback((): ChatMessage => ({
    id: 'init_welcome',
    sender: 'assistant',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    advisorData: {
      directAnswer: `Welcome to BreatheWise AI Advisor. I am grounded in verified atmospheric telemetry for ${profile.location.city}. Current air quality is in the ${aqiResult?.category || 'monitored'} range (CPCB AQI ${aqiResult?.aqi || 'N/A'}, Dominant: ${aqiResult?.dominantPollutant || 'PM2.5'}). What guidance can I generate for your household today?`,
      environmentalJustification: `Calculated from ${aqiResult?.standardDisplayName || 'Indian National CPCB 2014 Standard'}. Surface wind is ${weather?.windSpeed || '4.8'} km/h under ${weather?.isStagnantAir ? 'stagnant inversion' : 'dispersive flow'}.`,
      actionableSteps: [
        'Assess outdoor sports and school recess safety for children',
        'Determine exact window opening hours based on diurnal solar mixing',
        'Evaluate room air cleaner sizing and non-ozone sealing protocols',
        'Calculate commute exposure defense for two-wheelers and transit'
      ],
      householdBeneficiary: 'All household members',
      safetyOrMedicalDisclaimer: 'All recommendations are non-medical environmental exposure mitigation heuristics.',
      confidenceLevel: 'High',
      isFallback: true,
      source: 'welcome_initialization'
    }
  }), [profile.location.city, aqiResult?.category, aqiResult?.aqi, aqiResult?.dominantPollutant, aqiResult?.standardDisplayName, weather?.windSpeed, weather?.isStagnantAir]);

  // Restore chat messages from sessionStorage on initial load
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(CHAT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          queueMicrotask(() => {
            setMessages(parsed);
            setIsRestored(true);
          });
          return;
        }
      }
    } catch (e) {
      console.error('Failed to parse stored chat session:', e);
    }

    queueMicrotask(() => {
      setMessages([buildWelcomeMessage()]);
      setIsRestored(true);
    });
  }, [buildWelcomeMessage]);

  // Persist messages to sessionStorage whenever chat updates
  useEffect(() => {
    if (isRestored && messages.length > 0) {
      try {
        sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
      } catch (e) {
        console.error('Failed to save chat session:', e);
      }
    }
  }, [messages, isRestored]);

  const handleClearChat = () => {
    try {
      sessionStorage.removeItem(CHAT_STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
    setMessages([buildWelcomeMessage()]);
  };

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: generateChatId('user'),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const payload = {
        question: textToSend,
        environmentalContext: {
          aqi: typeof aqiResult?.aqi === 'number' ? aqiResult.aqi : null,
          category: aqiResult?.category || (typeof aqiResult?.aqi === 'number' ? 'Moderate' : 'Data Unavailable'),
          dominantPollutant: aqiResult?.dominantPollutant || null,
          dataSource: aqiResult?.dataSource || (aqiResult ? 'Telemetry Network' : 'Data Unavailable'),
          calculatedAt: aqiResult?.calculatedAt || new Date().toISOString(),
          temperature: typeof weather?.temperature === 'number' ? weather.temperature : null,
          windSpeed: typeof weather?.windSpeed === 'number' ? weather.windSpeed : null,
          humidity: typeof weather?.humidity === 'number' ? weather.humidity : null,
          dewPoint: typeof weather?.dewPoint === 'number' ? weather.dewPoint : null,
          isStagnant: typeof weather?.isStagnantAir === 'boolean' ? weather.isStagnantAir : null,
        },
        householdProfile: {
          city: profile.location.city,
          householdSize: profile.householdSize,
          hasChildren: profile.hasChildren,
          hasElderly: profile.hasElderly,
          hasRespiratorySensitivities: profile.hasRespiratorySensitivities,
          commuteMode: profile.commuteMode,
          airPurifierAvailable: profile.airPurifierAvailable,
        }
      };

      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      const aiMsg: ChatMessage = {
        id: generateChatId('ai'),
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        advisorData: json,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const sampleQuestions = [
    'Should I open my windows right now?',
    'Is outdoor exercise suitable for my family today?',
    'How can I reduce PM2.5 at home without an expensive purifier?',
    'What precautions are recommended for school-going children?'
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Banner: Planetary Mission Flight Advisor */}
      <div className="mission-panel-glow hud-bracket rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 telemetry-tag">
            <Bot className="w-3.5 h-3.5 text-cyan-400" />
            <span>Mission Control • Environmental AI Flight Advisor</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            BreatheWise Intelligence Assistant
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Strictly context-grounded conversational assistant powered by Google Gemini (gemini-3.5-flash-lite). Ingests your consented household vulnerabilities, live CPCB air quality, and surface boundary layer physics.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-cyan-300/80">
            <span>COM-LINK: ACTIVE</span>
            <span>•</span>
            <span>STRUCTURED JSON: ENFORCED</span>
            <span>•</span>
            <span>LATENCY: &lt;450MS</span>
          </div>
        </div>

        <div className="mission-panel rounded-2xl p-4 text-xs text-right space-y-1 shrink-0 border border-cyan-500/30">
          <span className="text-cyan-400 font-mono font-bold block telemetry-tag">Zero-Hallucination Guardrail</span>
          <span className="text-[11px] text-slate-400 block font-mono">Telemetry Attributed Guidance</span>
          <span className="text-[10px] text-emerald-400 block pt-1 border-t border-cyan-500/20">
            Grounded on {profile.location.city} Sensor Feed
          </span>
        </div>
      </div>

      {/* Suggested Questions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="mission-panel p-3.5 rounded-2xl hover:border-cyan-400/60 text-left text-slate-300 hover:text-white transition-all flex flex-col justify-between group shadow-lg"
          >
            <span className="font-medium line-clamp-2">{q}</span>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-cyan-500/15 text-[10px] text-cyan-400 font-mono">
              <span>Transmit Query</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Chat Console */}
      <div className="mission-panel hud-bracket rounded-3xl p-5 sm:p-7 shadow-2xl space-y-4">
        {/* Chat Control Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3 text-xs">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <span className="telemetry-tag text-slate-200">Environmental Flight Communication Log</span>
            <span className="text-[10px] text-cyan-400 font-mono">[{messages.length} Records]</span>
          </div>

          <button
            onClick={handleClearChat}
            title="Clear current session conversation"
            className="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-red-300 text-[11px] flex items-center gap-1.5 transition-colors border border-slate-700/80"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear Log</span>
          </button>
        </div>

        {/* Message Thread List */}
        <div role="log" aria-live="polite" aria-label="Advisor conversation history" className="space-y-4 max-h-[520px] overflow-y-auto pr-2 scrollbar-thin">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1.5`}
            >
              <div className="flex items-center gap-2 text-[10px] text-slate-400 px-1">
                {msg.sender === 'user' ? (
                  <>
                    <span>You</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span className="text-cyan-300 font-semibold">BreatheWise AI Engine</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </>
                )}
              </div>

              {msg.sender === 'user' ? (
                <div className="p-3.5 rounded-2xl bg-cyan-600/20 border border-cyan-500/40 text-slate-100 text-xs max-w-lg shadow-md">
                  {msg.text}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs space-y-3.5 max-w-2xl shadow-xl">
                  {msg.advisorData ? (
                    <>
                      {/* Direct Answer */}
                      <p className="text-slate-100 font-medium leading-relaxed text-[13px]">
                        {msg.advisorData.directAnswer}
                      </p>

                      {/* Environmental Justification */}
                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 text-[11px] text-slate-300 space-y-1">
                        <strong className="text-cyan-400 block font-semibold">Atmospheric Grounding:</strong>
                        <p className="leading-relaxed">{msg.advisorData.environmentalJustification}</p>
                      </div>

                      {/* Actionable Steps List */}
                      {msg.advisorData.actionableSteps && msg.advisorData.actionableSteps.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[11px] font-bold text-slate-200 block uppercase tracking-wider">
                            Recommended Household Interventions:
                          </span>
                          <ul className="space-y-1 text-[11px] text-slate-300">
                            {msg.advisorData.actionableSteps.map((step, sIdx) => (
                              <li key={sIdx} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Footer Metadata Badges */}
                      <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                        <span>Beneficiary: <strong className="text-slate-200">{msg.advisorData.householdBeneficiary}</strong></span>
                        <div className="flex items-center gap-1.5">
                          {msg.advisorData.isFallback !== undefined && (
                            <span className={`px-2 py-0.5 rounded border text-[9px] font-mono ${msg.advisorData.isFallback
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                              }`}>
                              {msg.advisorData.isFallback ? 'Engine: Offline Heuristic' : `Engine: ${msg.advisorData.model || 'Gemini'}`}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Confidence: {msg.advisorData.confidenceLevel}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-slate-300">{msg.text}</p>
                  )}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400 animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Analyzing atmospheric boundary layer & synthesizing grounded household heuristics...</span>
            </div>
          )}
        </div>

        {/* Input Bar Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-3 border-t border-slate-800 pt-4"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            aria-label="Environmental health query or prompt for AI Advisor"
            placeholder="Ask a question about today's PM2.5, ventilation, sports, or purifier CADR..."
            className="flex-1 px-4 py-3 rounded-2xl bg-slate-950 border border-slate-700/80 text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
          />
          <button
            type="submit"
            disabled={isLoading || !inputQuery.trim()}
            aria-label="Submit environmental health query"
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-2 hover:opacity-95 disabled:opacity-50 transition-opacity shadow-lg shadow-teal-500/25"
          >
            <span>Ask</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
