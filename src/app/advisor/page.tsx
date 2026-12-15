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

  const buildWelcomeMessage = useCallback((): ChatMessage => {
    const aqiText = aqiResult?.aqi !== null && aqiResult?.aqi !== undefined ? String(aqiResult.aqi) : 'Unavailable';
    const dominantText = aqiResult?.dominantPollutant || 'Unavailable';
    const windText = weather?.windSpeed !== null && weather?.windSpeed !== undefined ? `${weather.windSpeed.toFixed(1)} km/h` : 'Unavailable';
    const flowText = weather?.isStagnantAir === true ? 'light/stagnant wind' : weather?.isStagnantAir === false ? 'dispersive wind' : 'wind status unavailable';

    return {
      id: 'init_welcome',
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      advisorData: {
        directAnswer: `Welcome to BreatheWise AI. I use your selected city's current data for ${profile.location.city}. Current status: ${aqiResult?.category || 'Checking'} (CPCB AQI ${aqiText}, Main pollutant: ${dominantText}). What would you like to ask for your household today?`,
        environmentalJustification: `Calculated using ${aqiResult?.standardDisplayName || 'Indian CPCB 2014 Standard'}. Surface wind: ${windText} (${flowText}).`,
        actionableSteps: [
          'Check outdoor play and school commute timing for children',
          'Find practical hours to open or close windows',
          'Size an indoor HEPA air purifier and reduce indoor smoke',
          'Compare lower-exposure commute options'
        ],
        householdBeneficiary: 'All household members',
        safetyOrMedicalDisclaimer: 'All suggestions are non-medical household air-quality guidance.',
        confidenceLevel: aqiResult?.aqi !== null && aqiResult?.aqi !== undefined ? 'High' : 'Low',
        isFallback: true,
        source: 'welcome_initialization'
      }
    };
  }, [profile.location.city, aqiResult, weather]);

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
      {/* Header Banner */}
      <div className="bw-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium">
            <Bot className="w-3.5 h-3.5 text-teal-700" />
            <span>Family Air Quality Assistant</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#0f172a] tracking-tight">
            Ask BreatheWise AI
          </h1>

          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            Ask practical questions about today&apos;s air quality, opening windows, outdoor exercise, or indoor air care. Answers use your selected city&apos;s current reading and your household profile—and are not medical advice.
          </p>
        </div>

        <div className="bw-card-subtle p-4 text-xs space-y-1 shrink-0">
          <span className="text-[#0f766e] font-semibold block">Grounded in current data</span>
          <span className="text-[#475569] block">Non-medical household guidance</span>
          <span className="text-[#0f172a] font-medium block pt-1 border-t border-[#e2e8f0]">
            Selected city: {profile.location.city}
          </span>
        </div>
      </div>

      {/* Suggested Questions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="bw-card p-3.5 hover:border-[#0f766e]/50 text-left text-[#0f172a] transition-all flex flex-col justify-between group"
          >
            <span className="font-medium line-clamp-2">{q}</span>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#e2e8f0] text-[11px] text-[#0f766e] font-medium">
              <span>Ask question</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Chat Console */}
      <div className="bw-card p-5 sm:p-7 space-y-4">
        {/* Chat Control Header */}
        <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3 text-xs">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#0f766e]" />
            <span className="font-semibold text-[#0f172a]">Conversation</span>
            <span className="text-[11px] text-[#475569]">({messages.length} messages)</span>
          </div>

          <button
            onClick={handleClearChat}
            title="Clear current session conversation"
            className="px-2.5 py-1 rounded-lg bg-[#f3f2ee] hover:bg-red-50 text-[#475569] hover:text-red-700 text-xs flex items-center gap-1.5 transition-colors border border-[#e2e8f0]"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear chat</span>
          </button>
        </div>

        {/* Message Thread List */}
        <div role="log" aria-live="polite" aria-label="Advisor conversation history" className="space-y-4 max-h-[520px] overflow-y-auto pr-2 scrollbar-thin">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1.5`}
            >
              <div className="flex items-center gap-2 text-[11px] text-[#475569] px-1">
                {msg.sender === 'user' ? (
                  <>
                    <span>You</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-[#0f766e]" />
                    <span className="text-[#0f766e] font-semibold">BreatheWise AI</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </>
                )}
              </div>

              {msg.sender === 'user' ? (
                <div className="p-3.5 rounded-2xl bg-[#0f766e] text-white text-xs max-w-lg shadow-sm">
                  {msg.text}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] text-xs space-y-3.5 max-w-2xl">
                  {msg.advisorData ? (
                    <>
                      {/* Direct Answer */}
                      <p className="text-[#0f172a] font-medium leading-relaxed text-[13px]">
                        {msg.advisorData.directAnswer}
                      </p>

                      {/* Environmental Justification */}
                      <div className="p-3 rounded-xl bg-white border border-[#e2e8f0] text-xs text-[#475569] space-y-1">
                        <strong className="text-[#0f172a] block font-semibold">Data context:</strong>
                        <p className="leading-relaxed">{msg.advisorData.environmentalJustification}</p>
                      </div>

                      {/* Actionable Steps List */}
                      {msg.advisorData.actionableSteps && msg.advisorData.actionableSteps.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-xs font-semibold text-[#0f172a] block">
                            Practical steps:
                          </span>
                          <ul className="space-y-1 text-xs text-[#475569]">
                            {msg.advisorData.actionableSteps.map((step, sIdx) => (
                              <li key={sIdx} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#0f766e] shrink-0 mt-0.5" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Footer Metadata Badges */}
                      <div className="pt-2 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]">
                        <span>For: <strong className="text-[#0f172a]">{msg.advisorData.householdBeneficiary}</strong></span>
                        <div className="flex items-center gap-1.5">
                          {msg.advisorData.isFallback !== undefined && (
                            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${msg.advisorData.isFallback
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-teal-50 text-teal-800 border-teal-200'
                              }`}>
                              {msg.advisorData.isFallback ? 'Offline rule-based guidance' : `Model: ${msg.advisorData.model || 'Gemini'}`}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-medium">
                            Confidence: {msg.advisorData.confidenceLevel}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-[#0f172a]">{msg.text}</p>
                  )}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-[#f3f2ee] border border-[#e2e8f0] text-xs text-[#475569]">
              <RefreshCw className="w-4 h-4 animate-spin text-[#0f766e]" />
              <span>Checking current air quality and preparing your answer...</span>
            </div>
          )}
        </div>

        {/* Input Bar Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-3 border-t border-[#e2e8f0] pt-4"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            aria-label="Environmental health query or prompt for AI Advisor"
            placeholder="Ask a question about today's PM2.5, ventilation, outdoor exercise, or air purifiers..."
            className="flex-1 px-4 py-3 rounded-2xl bg-white border border-[#e2e8f0] text-[#0f172a] placeholder-[#94a3b8] text-xs focus:outline-none focus:border-[#0f766e] focus:ring-1 focus:ring-[#0f766e]/30"
          />
          <button
            type="submit"
            disabled={isLoading || !inputQuery.trim()}
            aria-label="Submit environmental health query"
            className="px-6 py-3 rounded-2xl bg-[#0f766e] hover:bg-[#0d655e] text-white font-semibold text-xs flex items-center gap-2 disabled:opacity-50 transition-colors shadow-sm"
          >
            <span>Ask</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
