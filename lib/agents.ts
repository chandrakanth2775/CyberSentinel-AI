import OpenAI from 'openai';

export type AnalysisType = 'url' | 'email' | 'log';
export type AgentFinding = { agent: string; status: 'completed' | 'skipped'; summary: string };
const client = () => {
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is not configured on the server.');
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

export async function runDefensiveAnalysis(type: AnalysisType, input: string) {
  const openai = client();
  const system = `You are CyberSentinel AI, a defensive cybersecurity analysis assistant. Analyze only the supplied ${type} content. Do not execute, fetch, or interact with URLs or files. Do not provide offensive instructions, exploit steps, malware code, or credential theft guidance. Return concise JSON with keys: verdict (benign|suspicious|malicious|inconclusive), risk (low|medium|high|critical), summary, indicators (array of strings), recommendedActions (array of defensive actions), limitations (array of strings). Be cautious, do not claim live reputation checks or external validation. Recommendations are advisory and must require human review.`;
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.1,
    response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: system }, { role: 'user', content: input.slice(0, 12000) }],
  });
  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error('The analysis model returned an empty response.');
  const analysis = JSON.parse(raw) as Record<string, unknown>;
  const agents: AgentFinding[] = [
    { agent: 'Threat Detection', status: 'completed', summary: 'Reviewed the supplied content for suspicious indicators.' },
    { agent: 'Investigation', status: 'completed', summary: 'Summarized evidence and context from the submitted sample.' },
    { agent: 'Threat Intelligence', status: 'skipped', summary: 'Live external reputation enrichment is not configured.' },
    { agent: 'Risk Analysis', status: 'completed', summary: `Model-assessed risk: ${String(analysis.risk ?? 'inconclusive')}.` },
    { agent: 'Response', status: 'completed', summary: 'Prepared advisory defensive actions; no action was executed.' },
    { agent: 'Digital Forensics', status: 'skipped', summary: 'A full forensic timeline requires structured host or event telemetry.' },
  ];
  return { analysis, agents, model: 'gpt-4o-mini' };
}
