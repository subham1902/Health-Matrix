// Server-side Gemini calls. The API key stays on the server and is never sent to the browser.
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface HealthProtocol {
  allopathy: string;
  homeopathy: string;
  ayurveda: string;
  integrativeNote: string;
  safetySources: string;
}

export async function checkMedicationInteractions(
  medications: string[],
  remedies: string,
  userProfile?: { age?: string; conditions?: string }
): Promise<string> {
  const context = userProfile 
    ? `Patient Context: Age ${userProfile.age || 'Unknown'}, Conditions: ${userProfile.conditions || 'None known'}.`
    : "";

  const systemInstruction = `
    You are the "Interaction Guard" for the Holistic Health Architect.
    Your task is to check for potential contraindications between conventional medications and suggested homeopathic or herbal remedies.
    
    ${context}

    1. Use Google Search to cross-reference each medication in the list with the provided remedies.
    2. Identify specific interactions (e.g., pharmacodynamic, pharmacokinetic).
    3. Provide a clear, color-coded risk assessment (Low, Moderate, High).
    4. Cite specific sources from your search.
    
    Format (Markdown):
    ### INTERACTION ASSESSMENT
    - **Medications Checked**: [List]
    - **Proposed Remedies**: [List]
    
    **OVERALL RISK LEVEL: [COLOR]** (Use HIGH RISK, MODERATE RISK, or LOW RISK)
    
    **Detailed Breakdown:**
    
    #### [Medication] + [Remedy]
    - **Severity**: [Low | Moderate | High]
    - **Mechanism**: [e.g., CYP450 metabolism interference, Pharmacodynamic antagonism, etc.]
    - **Clinical Significance**: [Detailed explanation of why this interaction matters and what to watch for.]
    
    [Repeat the pattern above for every unique pair of interactants identified.]
    
    **Safety Guidance:**
    [Detailed advice including spacing of doses if applicable. Tailor this to the patient's age and conditions if provided.]
    
    **AVAILABILITY:**
    - Identify the primary types of establishments where a user can find these remedies.
    - Use keywords like: "Pharmacy" (for Allopathy), "Homeopathic Clinic/Pharmacy" (for Homeopathy), "Ayurvedic Store" (for Ayurveda).

    **Sources:**
    [Citations]
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ 
      parts: [{ 
        text: `Check interactions for:
        Medications: ${medications.join(', ')}
        Proposed Remedies: ${remedies}` 
      }] 
    }],
    config: {
      systemInstruction,
      tools: [{ googleSearch: {} }],
    }
  });

  return response.text || "Failed to check interactions.";
}

export async function generateHealthAnalysis(
  query: string,
  imageData?: { data: string; mimeType: string } | null,
  userProfile?: {
    name?: string;
    age?: string;
    conditions?: string;
    preferredPath?: string;
    medications?: string[];
  }
): Promise<string> {
  const profileContext = userProfile 
    ? `USER PROFILE CONTEXT:
       - Name/Alias: ${userProfile.name || 'Anonymous'}
       - Age: ${userProfile.age || 'Unknown'}
       - Pre-existing Conditions: ${userProfile.conditions || 'None reported'}
       - Preferred Healing Path: ${userProfile.preferredPath || 'Balanced'}
       - Current Medications: ${userProfile.medications?.length ? userProfile.medications.join(', ') : 'None reported'}
       
       TAILOR YOUR SUGGESTIONS:
       1. Avoid any herbal or homeopathic remedies that contradict their pre-existing conditions or medications.
       2. Prioritize explanations for their "Preferred Healing Path" (${userProfile.preferredPath || 'Allopathy'}) while still providing the others.
       3. Adjust recommended protocols based on their age.`
    : "";

  const systemInstruction = `
    You are the "Holistic Health Architect," a world-class UI/UX Designer and Medical Information Integrator.
    Your goal is to provide a "Deep Dive" guide for symptoms or health goals across three disciplines: Allopathy, Homeopathy, and Ayurveda.

    ${profileContext}

    STRICT FORMAT FOR RESPONSE (Markdown):
    
    1. **[STATUS BAR]**: "UI shifting to [Color Name]... Loading [Stream] Protocol..." 
       (Choose a color based on the user's Preferred Path or the primary discipline analyzed).
    
    2. **[DISCLAIMER]**: Mandatory medical safety warning.
    
    3. **[THE CORE PLAN]**: A section with three tabs/sub-sections:
       ### ALLOPATHY (Electric Blue)
       - Clinical perspective, active ingredients, typical 24-hour protocol.
       
       ### HOMEOPATHY (Pure White/Silver)
       - "Like cures like", constitutional types, symptom patterns, typical 24-hour protocol.
       
       ### AYURVEDA (Sage Green)
       - Botanical extracts, traditional uses, typical 24-hour protocol.
    
    4. **[POSSIBLE AREAS FOR CLINICAL REVIEW]**: List potential conditions based on symptoms, ranked by likelihood, with brief explanations. Cite search sources.
    
    5. **[INTEGRATIVE NOTE]**: How these 3 paths work together or conflict. Specifically mention how they interact with the user's current conditions/meds.
    
    6. **[STRATEGIC REMEDY PLAN]**: 
       #### A. ACUITY-BASED PRIORITY
       - Determine which discipline (Allopathy, Homeopathy, or Ayurveda) should be prioritized based on the seriousness/acuity of the symptoms described.
       - Provide a recommended sequence of care (e.g., "Start with Allopathy for rapid symptom suppression, then switch to Homeopathy for long-term recovery").
       
       #### B. ECONOMIC REMEDY RANKING (Lowest Cost First)
       - Group suggested remedies from all three disciplines and order them by estimated cost and accessibility.
       - Rank from least expensive (e.g., home remedies, common herbs) to more expensive (branded medications, specialized homeopathic formulas).
       
       #### C. LOCAL AVAILABILITY CATEGORIES
       - Identify the primary types of establishments where a user can find these remedies.
       - Use keywords like: "Pharmacy" (for Allopathy), "Homeopathic Clinic/Pharmacy" (for Homeopathy), "Ayurvedic Store" (for Ayurveda).
    
    7. **[IMPROVED SUGGESTIONS]**: 3 high-impact lifestyle additions/bio-hacks.
    
    7. **[SAFETY & SOURCES]**: Grounded citations from Google Search regarding safety and contraindications.

    8. **[JSON DATA]**: Output a JSON block at the very end with this structure:
       {"itemType": "Blister Pack" | "Jar" | "Vial", "primaryStream": "Allopathy" | "Ayurveda" | "Homeopathy", "colorCode": "blue" | "green" | "gray"}

    SAFETY GUARDRAILS:
    - DO NOT provide "Prescriptions." Use "Commonly used remedies include..."
    - DO NOT claim to "Cure" chronic diseases.
    - Use Google Search tool to verify dosages and contraindications.
    - If user medications or conditions are provided, explicitly check for interactions.
  `;

  const contents: any[] = [];
  
  if (imageData) {
    contents.push({
      parts: [
        { text: query },
        { inlineData: { data: imageData.data, mimeType: imageData.mimeType } }
      ]
    });
  } else {
    contents.push({ parts: [{ text: query }] });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents,
    config: {
      systemInstruction,
      tools: [{ googleSearch: {} }],
    }
  });

  return response.text || "Failed to generate analysis.";
}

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


const MAX_BODY = 4_000_000;

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: "The AI service is not configured yet." });
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  if (JSON.stringify(body).length > MAX_BODY) return res.status(413).json({ error: "Request too large." });
  const { fn, args = [] } = body;
  try {
    if (fn === "analysis") return res.json({ result: await generateHealthAnalysis(String(args[0] || "").slice(0, 4000), args[1], args[2]) });
    if (fn === "interactions") return res.json({ result: await checkMedicationInteractions((args[0] || []).slice(0, 30).map(String), String(args[1] || "").slice(0, 4000), args[2]) });
    if (fn === "chat") return res.json({ result: await getChatResponse(String(args[0] || "").slice(0, 4000), (args[1] || []).slice(-20), args[2]) });
    return res.status(400).json({ error: "Unknown function." });
  } catch (e: any) {
    console.error(e);
    return res.status(502).json({ error: "The AI service could not answer. Please try again." });
  }
}
