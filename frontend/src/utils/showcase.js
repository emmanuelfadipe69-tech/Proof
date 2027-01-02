export function percentChange(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function formatPercentChange(current, previous) {
  const value = percentChange(current, previous);
  if (value === null) return 'Not available';
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export function formatShowcaseDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function filterShowcaseReports(reports, query = '', category = 'All') {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return reports.filter((report) => {
    if (category !== 'All' && report.category !== category) return false;
    if (terms.length === 0) return true;
    const searchable = [
      report.title,
      report.claim,
      report.intro,
      report.category,
      report.subject,
      ...report.keyFacts.map((fact) => `${fact.label} ${fact.value}`),
    ].join(' ').toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}
