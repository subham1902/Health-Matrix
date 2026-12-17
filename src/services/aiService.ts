async function callAI<T>(fn: string, args: unknown[]): Promise<T> {
  const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fn, args }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "AI request failed");
  return data.result as T;
}

export async function getChatResponse(message: string, history: { role: 'user' | 'model', parts: [{ text: string }] }[], userProfile?: any): Promise<{ response: string, suggestions: string[] }> {
  try {
    return await callAI("chat", [message, history, userProfile]);
  } catch (error) {
    console.error("Chat error:", error);
    return {
      response: "I apologize, but I encountered an issue processing that request. Please try again.",
      suggestions: ["Can you explain the Allopathic view again?", "What are the risks of this?", "Tell me more about the Ayurvedic perspective."]
    };
  }
}
