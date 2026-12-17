async function callAI<T>(fn: string, args: unknown[]): Promise<T> {
  const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fn, args }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "AI request failed");
  return data.result as T;
}

export interface HealthProtocol {
  allopathy: string;
  homeopathy: string;
  ayurveda: string;
  integrativeNote: string;
  safetySources: string;
}

export function checkMedicationInteractions(medications: string[], remedies: string, userProfile?: { age?: string; conditions?: string }): Promise<string> {
  return callAI<string>("interactions", [medications, remedies, userProfile]);
}

export function generateHealthAnalysis(query: string, imageData?: { data: string; mimeType: string } | null,
  userProfile?: { name?: string; age?: string; conditions?: string; preferredPath?: string; medications?: string[] }): Promise<string> {
  return callAI<string>("analysis", [query, imageData, userProfile]);
}
