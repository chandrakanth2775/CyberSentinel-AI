import { GoogleGenAI } from '@google/genai';

export type AnalysisType = 'url' | 'email' | 'log';
export type AgentFinding = { agent: string; status: 'completed' | 'skipped'; summary: string };

export async function runDefensiveAnalysis(type: AnalysisType, input: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured on the server.');

  const gemini = new GoogleGenAI({ apiKey });
  const system = `You are CyberSentinel AI, a defensive cybersecurity analysis assistant. Analyze only the supplied ${type} content. Do not execute, fetch, or interact with URLs or files. Do not provide offensive instructions, exploit steps, malware code, or credential theft guidance. Return valid JSON with keys: verdict (benign|suspicious|malicious|inconclusive), risk (low|medium|high|critical), summary, indicators (array of strings), recommendedActions (array of defensive actions), limitations (array of strings). Be cautious, do not claim live reputation checks or external validation. Recommendations are advisory and must require human review.`;

  const response = await gemini.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: input.slice(0, 12000),
    config: {
      systemInstruction: system,
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  });

  const raw = response.text;
  if (!raw) throw new Error('The Gemini analysis model returned an empty response.');

  let analysis: Record<string, unknown>;
  try {
    analysis = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    throw new Error('Gemini returned an invalid analysis response. Please retry.');
  }

  const agents: AgentFinding[] = [
    { agent: 'Threat Detection', status: 'completed', summary: 'Reviewed the supplied content for suspicious indicators.' },
    { agent: 'Investigation', status: 'completed', summary: 'Summarized evidence and context from the submitted sample.' },
    { agent: 'Threat Intelligence', status: 'skipped', summary: 'Live external reputation enrichment is not configured.' },
    { agent: 'Risk Analysis', status: 'completed', summary: `Model-assessed risk: ${String(analysis.risk ?? 'inconclusive')}.` },
    { agent: 'Response', status: 'completed', summary: 'Prepared advisory defensive actions; no action was executed.' },
    { agent: 'Digital Forensics', status: 'skipped', summary: 'A full forensic timeline requires structured host or event telemetry.' },
  ];

  return { analysis, agents, model: 'gemini-3.8-flash' };
}
