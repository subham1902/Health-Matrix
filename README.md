<div align="center">
  <img src="assets/banner.jpg" alt="Health Matrix — Integrative Health & Medication Safety" width="100%" />

  <br /><br />

  [![React 19](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Gemini AI](https://img.shields.io/badge/Gemini%20AI-Google%20GenAI-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
</div>

# Health Matrix — Integrative Health & Medication Safety Platform

**Health Matrix** is an AI-assisted integrative health and medication safety workspace built with React 19, TypeScript, Express, and Gemini AI. It helps users compare **Allopathy**, **Homeopathy**, and **Ayurveda / Herbal** approaches side by side while checking for potential contraindications between active medications and complementary remedies.

> **Educational & Informational Use:** Health Matrix is a decision-support exploration tool and does not replace licensed medical advice or clinical diagnosis.

---

## Core Capabilities

- **Interaction Guard (`checkMedicationInteractions`):** Cross-references a user's active medications against homeopathic or herbal remedies using Gemini AI with Google Search grounding, surfacing pharmacodynamic/pharmacokinetic interaction notes, Low/Moderate/High risk ratings, and cited sources.
- **Tri-Modality Protocol Comparison (`PhilosophyComparison` & `generateHealthAnalysis`):** Structured side-by-side synthesis across **Allopathy**, **Homeopathy**, and **Ayurveda/Herbal** lenses with integrative safety notes.
- **Symptom Checker & Visual Analysis (`CheckerView`):** Guided symptom assessment alongside health history and patient profile context.
- **Medication Manager & Health Tracker (`MedManager`, `TrackerView`):** Track active prescriptions, log symptoms over time, and visualize trends with `recharts`.
- **AI Health Assistant & Learning Hub (`ChatAssistant`, `Glossary`, `VideoLearning`):** Contextual Q&A, clinical terminology reference, and curated educational guides with dark/light theme support.

---

## Architecture & Key Modules

| Path | Role |
|---|---|
| `src/services/geminiService.ts` | Gemini AI protocol synthesis (`HealthProtocol`) and Google Search-grounded medication interaction checks |
| `src/services/aiService.ts` | Client-side AI orchestration and assistant request handling |
| `src/components/CheckerView.tsx` | Symptom checker and analysis workflow |
| `src/components/MedManager.tsx` | Active medication list and interaction screening inputs |
| `src/components/TrackerView.tsx` | Longitudinal symptom logging and trend visualization |
| `src/components/PhilosophyComparison.tsx` | Multi-modality integrative comparison view |
| `src/components/ChatAssistant.tsx` | Interactive conversational health assistant |
| `src/components/ProfileView.tsx` & `Onboarding.tsx` | Patient context (age, conditions) persisted locally |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Motion, Lucide React, Recharts
- **AI & Grounding:** `@google/genai` (Gemini API + Google Search grounding)
- **Server:** Express, dotenv

---

## Run Locally

**Prerequisites:** Node.js (v20+)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env.local` or `.env`):
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   ```
3. Start the dev server (runs on port `3000`):
   ```bash
   npm run dev
   ```
4. Type-check:
   ```bash
   npm run lint
   ```
