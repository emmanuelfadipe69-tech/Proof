export const EVIDENCE_CLASSIFICATIONS = [
  { value: 'supports', label: 'Supports the claim' },
  { value: 'contradicts', label: 'Contradicts the claim' },
  { value: 'context', label: 'Provides context' },
  { value: 'unverified', label: 'Unverified' },
];

export const EVIDENCE_VERIFICATION_STATUSES = [
  { value: 'not_reviewed', label: 'Not reviewed' },
  { value: 'pending_verification', label: 'Pending verification' },
  { value: 'verified', label: 'Verified' },
  { value: 'rejected', label: 'Rejected' },
];

export const EVIDENCE_ORIGINS = [
  { value: 'manual', label: 'Manually added' },
  { value: 'firecrawl', label: 'Retrieved through Firecrawl' },
  { value: 'attachment', label: 'Imported from attachment' },
  { value: 'other', label: 'Other source' },
];

function optionLabel(options, value) {
  return options.find((option) => option.value === value)?.label || value;
}

export function evidenceClassificationLabel(value) {
  return optionLabel(EVIDENCE_CLASSIFICATIONS, value);
}

export function evidenceVerificationStatusLabel(value) {
  return optionLabel(EVIDENCE_VERIFICATION_STATUSES, value);
}

export function evidenceOriginLabel(value) {
  return optionLabel(EVIDENCE_ORIGINS, value);
}

export function formatPublicationDate(value) {
  if (!value) return 'Not supplied';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}
