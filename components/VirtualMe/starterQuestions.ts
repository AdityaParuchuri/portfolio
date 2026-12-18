// Phrased as things a visitor would say *to* the virtual Aditya, and each
// answerable from lib/persona.ts -- the system prompt forbids inventing facts,
// so a starter the persona can't answer would be a bad first impression.
export const STARTER_QUESTIONS = [
  "What do you do at Plaid?",
  "Tell me about Pocket Remote",
  "What have you built with LLMs?",
] as const;
