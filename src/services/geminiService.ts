import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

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
