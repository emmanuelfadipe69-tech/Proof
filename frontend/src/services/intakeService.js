import { api } from '../api';

export function deriveInvestigationTitle(message) {
  const firstLine = message.split(/\r?\n/).find((line) => line.trim())?.trim() || message.trim();
  const shortened = firstLine.length > 100 ? `${firstLine.slice(0, 97).trim()}...` : firstLine;
  return shortened.length >= 3 ? shortened : 'Investigation';
}

export function createIntakePayload({ message, context }) {
  const claimText = message.trim();
  const contextText = context?.trim();
  return {
    title: deriveInvestigationTitle(claimText),
    claim_text: claimText,
    ...(contextText ? { context: contextText } : {}),
  };
}

export function submitIntake(input) {
  return api.createInvestigation(createIntakePayload(input));
}
