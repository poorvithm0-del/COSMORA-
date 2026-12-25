import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { MISSIONS } from '../data/missions';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  missionName?: string;
}

interface AIAssistantPanelProps {
  initialMissionId: string;
  initialPrompt?: { topic: string; context: string } | null;
  onClearInitialPrompt?: () => void;
}

const SUGGESTIONS = [
  'Why is Voyager 1 still communicating after 49+ years?',
  'How does James Webb stay cold enough for infrared astronomy?',
  'Compare Chandrayaan-3 and Artemis lunar objectives.',
  'How do gravity assists speed up deep-space probes?',
];

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  initialMissionId,
  initialPrompt,
  onClearInitialPrompt,
}) => {
  const [missionId, setMissionId] = useState(initialMissionId || 'voyager-1');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Welcome to COSMORA AI. Select any mission context on the left or ask me to explain orbital mechanics, spacecraft instruments, discoveries, or communication delays in plain English.',
      missionName: 'Mission Intelligence Ready',
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  const selectedMission = MISSIONS.find((m) => m.id === missionId) || MISSIONS[0];

  useEffect(() => {
    if (initialMissionId) setMissionId(initialMissionId);
  }, [initialMissionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const askQuestion = async (questionText: string, topicTitle?: string, extraContext?: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;
    setError(null);
    setInput('');

    const nextHistory = [...messages, { role: 'user' as const, text: trimmed, missionName: selectedMission.name }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          missionName: selectedMission.name,
          topicTitle: topicTitle || undefined,
          missionContext: extraContext || `${selectedMission.overview} Speed: ${selectedMission.speedKmS} km/s. Distance: ${selectedMission.distanceFromSunAu} AU from Sun.`,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = (await resp.json()) as { answer?: string; error?: string };
      if (!resp.ok || !json.answer) {
        throw new Error(json.error || `Request failed (${resp.status})`);
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: json.answer!, missionName: topicTitle || selectedMission.name },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Space Assistant.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrompt) {
      askQuestion(
        `Explain "${initialPrompt.topic}" for ${selectedMission.name} in simple, engaging language.`,
        initialPrompt.topic,
        initialPrompt.context,
      );
      onClearInitialPrompt?.();
    }
  }, [initialPrompt]);

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      <div className="pb-6 border-b border-slate-700/35">
        <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">Explore With AI</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
          AI Space Assistant
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">
          Ask mission-contextual questions powered by Gemini on the COSMORA backend. Technical astrophysics translated into clear explanations.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Mission Context & Quick Prompts */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl cosmos-panel p-5">
            <label htmlFor="ai-mission-select" className="text-xs font-mono uppercase text-slate-400">
              Active Mission Context
            </label>
            <select
              id="ai-mission-select"
              value={missionId}
              onChange={(e) => setMissionId(e.target.value)}
              className="mt-2 w-full px-3 py-2.5 rounded-lg bg-[#050a18] border border-slate-600/60 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              {MISSIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.agency})
                </option>
              ))}
            </select>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed">
              {selectedMission.shortDescription}
            </p>
          </div>

          <div className="rounded-xl cosmos-panel p-5">
            <h2 className="text-xs font-mono uppercase text-slate-400">Suggested Questions</h2>
            <div className="mt-3 flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={loading}
                  onClick={() => askQuestion(s)}
                  className="text-left px-3 py-2.5 rounded-lg bg-[#050a18] border border-slate-700/40 text-xs text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Chat Workspace */}
        <div className="lg:col-span-8 rounded-xl cosmos-panel flex flex-col min-h-[520px] max-h-[68vh]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="text-[11px] font-mono text-slate-500 mb-1">
                  {m.role === 'user' ? 'You' : `COSMORA AI · ${m.missionName || selectedMission.name}`}
                </div>
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-cyan-500/20 border border-cyan-400/40 text-white'
                      : 'bg-[#060c1c] border border-slate-700/45 text-slate-200'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-cyan-300 font-mono">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                Analyzing mission telemetry &amp; drafting explanation…
              </div>
            )}
            {error && (
              <div className="rounded-lg bg-rose-950/60 border border-rose-500/40 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
            className="p-4 border-t border-slate-700/40 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask anything about ${selectedMission.name}...`}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#050a18] border border-slate-600/60 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
