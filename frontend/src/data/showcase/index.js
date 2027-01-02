import appleRevenue from './apple-revenue.js';
import googleAppleSearch from './google-apple-search.js';
import pfizerEfficacy from './pfizer-efficacy.js';
import volkswagenEmissions from './volkswagen-emissions.js';
import ozoneRecovery from './ozone-recovery.js';

export const showcaseEditorialLabel = 'Curated editorial showcase · Not produced by Proof’s automated investigation engine';

export const showcaseReports = [
  appleRevenue,
  googleAppleSearch,
  pfizerEfficacy,
  volkswagenEmissions,
  ozoneRecovery,
];

export const showcaseCategories = [
  'All',
  'Business',
  'Technology',
  'Science',
  'Corporate Accountability',
  'Environment',
];

export function getShowcaseReport(slug) {
  return showcaseReports.find((report) => report.slug === slug);
}
