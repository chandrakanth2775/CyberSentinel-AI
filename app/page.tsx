'use client';

import { useEffect, useState } from 'react';
import { signOut } from 'next-auth/react';
import { UserRound, X } from 'lucide-react';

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

type UserProfile = { name?: string | null; email?: string | null; image?: string | null; id?: string };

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
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    fetch('/api/auth/session')
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load session');
        return response.json();
      })
      .then((session) => {
        if (active && session?.user) setProfile(session.user as UserProfile);
      })
      .catch(() => {
        if (active) setProfile(null);
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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
          <div className="relative">
            <button
              type="button"
              aria-label="Open user profile"
              aria-expanded={profileOpen}
              onClick={() => setProfileOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-slate-700 bg-slate-900 text-emerald-300 transition hover:border-emerald-400 hover:bg-slate-800"
            >
              {profile?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.image} alt="" className="h-full w-full object-cover" />
              ) : profile?.name || profile?.email ? (
                <span className="text-sm font-semibold">{(profile.name?.trim()?.[0] || profile.email?.[0] || 'U').toUpperCase()}</span>
              ) : (
                <UserRound size={19} aria-hidden="true" />
              )}
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-2xl">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your account</p>
                    <p className="mt-2 truncate text-sm font-semibold text-white">{profileLoading ? 'Loading profile…' : profile?.name || 'Signed-in user'}</p>
                    <p className="mt-1 break-all text-xs text-slate-400">{profile?.email || (profileLoading ? 'Checking session' : 'Session unavailable')}</p>
                    <p className="mt-3 text-xs font-medium text-emerald-400">{profile ? '● Account connected' : '● Not authenticated'}</p>
                  </div>
                  <button type="button" aria-label="Close profile menu" onClick={() => setProfileOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
                    <X size={16} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="mt-4 w-full rounded-lg border border-slate-700 px-3 py-2 text-left text-sm font-medium text-slate-300 transition hover:border-red-800 hover:text-red-300"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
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
