
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppTab = 'home' | 'tracker' | 'checker' | 'assistant' | 'profile';

export interface SymptomLog {
  id: string;
  date: string;
  symptom: string;
  severity: number;
  notes: string;
}

export interface UserProfile {
  id?: string;
  name: string;
  age: string;
  gender: string;
  conditions: string;
  preferredPath: string;
  medications: string[];
  theme: 'light' | 'dark' | 'high-contrast';
  savedQueries: { query: string; timestamp: string }[];
}
