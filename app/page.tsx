'use client';

import { useState } from 'react';

const metrics = [
  { label: 'Active incidents', value: '08', note: '+2 require review' },
  { label: 'Threats analyzed', value: '1,284', note: 'Across demo telemetry' },
  { label: 'High-risk findings', value: '03', note: 'Analyst attention needed' },
  { label: 'Agents online', value: '06/06', note: 'Workflow modules shown' },
];
const agents = [
  { name: 'Threat Detection', role: 'Identifies suspicious indicators' },
  { name: 'Investigation', role: 'Correlates evidence and context' },
  { name: 'Threat Intelligence', role: 'Adds reputation and threat context' },
  { name: 'Risk Analysis', role: 'Scores severity and business impact' },
  { name: 'Response', role: 'Prepares analyst-approved actions' },
  { name: 'Digital Forensics', role: 'Builds evidence timelines' },
];

type Result = {
  analysis?: {
    verdict?: string;
    risk?: string;
    summary?: string;
    indicators?: string[];
    recommendedActions?: string[];
    limitations?: string[];
  };
  agents?: { agent: string; status: string; summary: string }[];
  model?: string;
};

export default function Home() {
  const [type, setType] = useState<'url' | 'email' | 'log'>('url');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);

  async function handleAnalyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setResult(null);
    if (input.trim().length < 5) {
      setError('Enter at least 5 characters to analyze.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, input: input.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Analysis request failed.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete analysis.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs font-semibold tracking-[.28em] text-emerald-400">BLACK SHIELD · SECURITY OPERATIONS</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">CyberSentinel <span className="text-emerald-400">AI</span></h1>
            <p className="mt-1 text-sm text-slate-400">Autonomous threat detection, investigation &amp; response</p>
          </div>
          <span className="rounded-full border border-emerald-900 bg-emerald-950/60 px-4 py-2 text-sm text-emerald-300">● Demo environment</span>
        </header>

        <section className="grid gap-4 py-8 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((m) => <article key={m.label} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"><p className="text-sm text-slate-400">{m.label}</p><p className="my-3 text-3xl font-semibold">{m.value}</p><p className="text-xs text-slate-500">{m.note}</p></article>)}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
          <article className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Security analysis workspace</h2><p className="mt-1 text-sm text-slate-400">Submit an indicator for defensive analysis.</p></div><span className="text-xs text-slate-500">MVP preview</span></div>
            <form onSubmit={handleAnalyze} className="mt-6 space-y-4">
              <label className="block text-sm text-slate-300">Analysis type
                <select value={type} onChange={(e) => setType(e.target.value as 'url' | 'email' | 'log')} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3">
                  <option value="url">Suspicious URL</option><option value="email">Phishing email</option><option value="log">Security log</option>
                </select>
              </label>
              <label className="block text-sm text-slate-300">URL, email content, or log sample
                <textarea value={input} onChange={(e) => setInput(e.target.value)} required minLength={5} maxLength={12000} rows={6} placeholder="Paste a suspicious URL, email text, or sanitized log lines…" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 placeholder:text-slate-600" />
              </label>
              <button disabled={loading} className="rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Analyzing…' : 'Analyze indicator'}</button>
              <p className="text-xs text-slate-500">Use only data you are authorized to analyze. Results are advisory; no response action is executed.</p>
            </form>
            {error && <div role="alert" className="mt-5 rounded-xl border border-red-900 bg-red-950/40 p-4 text-sm text-red-300">{error}</div>}
            {result?.analysis && <section aria-live="polite" className="mt-6 space-y-4 rounded-xl border border-emerald-900 bg-slate-950/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-semibold">Analysis result</h3><span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-emerald-300">{result.analysis.verdict ?? 'Inconclusive'} · {result.analysis.risk ?? 'Unknown'} risk</span></div>
              <p className="text-sm text-slate-300">{result.analysis.summary}</p>
              {Boolean(result.analysis.indicators?.length) && <div><h4 className="text-sm font-semibold">Indicators</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">{result.analysis.indicators?.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
              {Boolean(result.analysis.recommendedActions?.length) && <div><h4 className="text-sm font-semibold">Recommended defensive actions</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">{result.analysis.recommendedActions?.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
              {Boolean(result.analysis.limitations?.length) && <div><h4 className="text-sm font-semibold">Limitations</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">{result.analysis.limitations?.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
              <p className="text-xs text-slate-500">Model: {result.model ?? 'AI'} · Findings are advisory and require analyst review.</p>
              {result.agents && <div><h4 className="text-sm font-semibold">Workflow activity</h4><div className="mt-2 space-y-2">{result.agents.map((agent) => <div key={agent.agent} className="rounded-lg bg-slate-900 p-3"><div className="flex justify-between gap-3 text-sm"><span>{agent.agent}</span><span className="text-emerald-300">{agent.status}</span></div><p className="mt-1 text-xs text-slate-500">{agent.summary}</p></div>)}</div></div>}
            </section>}
          </article>

          <article className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <h2 className="text-lg font-semibold">Agent orchestration</h2><p className="mt-1 text-sm text-slate-400">Six specialist modules in the workflow.</p>
            <div className="mt-5 space-y-3">{agents.map((a) => <div key={a.name} className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3"><div><p className="text-sm font-medium">{a.name}</p><p className="mt-1 text-xs text-slate-500">{a.role}</p></div><span className="whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-1 text-[10px] text-emerald-300">Configured module</span></div>)}</div>
          </article>
        </section>
        <footer className="mt-8 flex flex-wrap justify-between gap-3 border-t border-slate-800 pt-5 text-xs text-slate-500"><span>CyberSentinel AI · Defensive security tooling</span><span>Response actions always require human approval.</span></footer>
      </div>
    </main>
  );
}
