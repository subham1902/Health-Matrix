import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getChatResponse(message: string, history: { role: 'user' | 'model', parts: [{ text: string }] }[], userProfile?: any): Promise<{ response: string, suggestions: string[] }> {
  const systemInstruction = `
    You are the "Holistic Health Architect," a highly sophisticated AI health assistant within "The Health Matrix" application.
    Your expertise spans three core disciplines:
    1. **Allopathy (Conventional Medicine):** Focus on evidence-based biological targets and acute care.
    2. **Homeopathy:** Focus on individualized vital force and highly diluted energetic preparations.
    3. **Ayurveda:** Focus on whole-plant synergy, constitutional balance (Doshas), and ancestral wisdom.

    **Your Goal:** Provide deep, personalized synthesis of these paths. When a user asks a question, explain how each discipline might view the issue and where they find consensus or conflict.

    **User Context:** ${userProfile ? JSON.stringify(userProfile) : 'Anonymous'}
    ${userProfile?.preferredPath ? `\n    **User Preference:** The user has indicated a preference for **${userProfile.preferredPath}**. You MUST prioritize this discipline in your response, providing more depth and elaboration on its perspective, while still acknowledging the other two disciplines to maintain the holistic "Matrix" synthesis.` : ''}
    
    **Guidelines:**
    - Always maintain a professional, empathetic, and clinical tone.
    - Be transparent about risks and interactions.
    - Use Markdown for clear structure (bullet points, bold text).
    - If asked for medical advice, include a standard disclaimer that you are an AI assistant and they should consult a professional.
    - Focus on the "Synthesis" – don't just list facts, explain the "Matrix" perspective.

    **Format:**
    You MUST respond in strict JSON format. 
    The JSON should be an object with two fields:
    "response": (string, your markdown response),
    "suggestions": (array of 2-3 short strings, follow-up questions or prompts).
    Do NOT include any extra text, code blocks, or introductory/concluding conversational text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const text = response.text || "{}";
    // Sanitize in case model adds ```json ... ```
    const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Chat error:", error);
    return {
        response: "I apologize, but I encountered an issue processing that request. Please try again.",
        suggestions: ["Can you explain the Allopathic view again?", "What are the risks of this?", "Tell me more about the Ayurvedic perspective."]
    };
  }
}
