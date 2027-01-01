export const INVESTIGATION_STATUSES = [
  { value: 'received', label: 'Received' },
  { value: 'clarifying', label: 'Clarifying' },
  { value: 'researching', label: 'Researching' },
  { value: 'under_review', label: 'Under review' },
  { value: 'completed', label: 'Completed' },
];

export function investigationStatusLabel(value) {
  return INVESTIGATION_STATUSES.find((status) => status.value === value)?.label || value;
}
